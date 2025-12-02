/**
 * Advanced AI & Automation - Evidence Classification Models
 * Next-Generation AI Features for JusticeLedger OS
 * 
 * Features:
 * - Automated Evidence Classification (ML-powered categorization)
 * - Digital Evidence Chain Integrity
 * - Hash Generation and Verification
 * - Cross-Platform Evidence Analysis
 * - Forensic Image/Video Analysis
 * - Audio Evidence Processing
 * - Document Classification and OCR
 * 
 * Compliance:
 * - Chain of custody requirements
 * - ISO 27001 digital evidence standards
 * - Cryptographic integrity verification
 * - Multi-format support
 */

const mongoose = require('mongoose');

const EvidenceClassificationSchema = new mongoose.Schema({
  // Evidence Core Data
  evidenceId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  caseId: {
    type: String,
    required: true,
    index: true
  },
  
  // Evidence Classification
  evidenceType: {
    type: String,
    enum: [
      'digital_document', 'image', 'video', 'audio', 'text', 'database', 
      'mobile_data', 'email', 'social_media', 'blockchain_record', 
      'surveillance_footage', 'forensic_scan', 'metadata', 'other'
    ],
    required: true
  },
  classificationLevel: {
    type: String,
    enum: ['public', 'confidential', 'secret', 'top_secret', 'restricted'],
    default: 'confidential'
  },
  
  // AI Classification Results
  aiClassification: {
    primaryCategory: {
      type: String,
      enum: [
        'financial_record', 'communication', 'legal_document', 'multimedia', 
        'surveillance', 'forensic_evidence', 'contract', 'correspondence', 
        'digital_artifacts', 'transaction_record', 'intellectual_property'
      ],
      required: true
    },
    subCategories: [String],
    confidenceScore: {
      type: Number,
      min: 0,
      max: 100,
      required: true
    },
    aiModelVersion: String,
    classificationMethod: {
      type: String,
      enum: ['cnn', 'resnet', 'yolo', 'bert', 'gpt', 'custom_ml', 'ensemble'],
      default: 'ensemble'
    }
  },
  
  // Digital Evidence Chain of Custody
  chainOfCustody: {
    hashAlgorithm: {
      type: String,
      enum: ['SHA-256', 'SHA-512', 'MD5', 'SHA-3'],
      default: 'SHA-256'
    },
    originalHash: {
      type: String,
      required: true
    },
    currentHash: String,
    hashVerificationStatus: {
      type: String,
      enum: ['verified', 'mismatch', 'pending', 'failed'],
      default: 'pending'
    },
    custodyHistory: [{
      timestamp: Date,
      action: { type: String, enum: ['collected', 'analyzed', 'transferred', 'accessed', 'modified', 'archived'] },
      performedBy: String,
      details: String,
      hashAtAction: String,
      location: String,
      signature: String
    }]
  },
  
  // File and Technical Information
  fileMetadata: {
    fileName: String,
    fileSize: Number,
    mimeType: String,
    fileExtension: String,
    creationDate: Date,
    modificationDate: Date,
    accessDate: Date,
    filePath: String,
    originalLocation: String,
    compressionStatus: { type: String, enum: ['none', 'compressed', 'encrypted', 'compressed_encrypted'] },
    formatVersion: String
  },
  
  // Digital Forensics Analysis
  forensicAnalysis: {
    digitalFingerprint: {
      type: String,
      unique: true
    },
    deviceInformation: {
      deviceType: String,
      operatingSystem: String,
      softwareVersion: String,
      hardwareSpecs: mongoose.Schema.Types.Mixed
    },
    dataIntegrity: {
      bitRotDetection: Boolean,
      dataCorruption: Boolean,
      recoveryAttempts: Number,
      integrityScore: { type: Number, min: 0, max: 100 }
    },
    hiddenData: {
      steganographyDetected: Boolean,
      hiddenPartitions: Boolean,
      slackSpace: Boolean,
      alternateDataStreams: Boolean
    }
  },
  
  // Media-Specific Analysis
  multimediaAnalysis: {
    // Image Analysis
    imageAnalysis: {
      dimensions: { width: Number, height: Number },
      colorDepth: Number,
      hasEXIF: Boolean,
      gpsCoordinates: { lat: Number, lng: Number },
      cameraInfo: String,
      facesDetected: Number,
      textExtracted: String,
      objectDetection: [String],
      aiGenerated: { type: Boolean, default: false },
      authenticityScore: { type: Number, min: 0, max: 100 }
    },
    
    // Video Analysis
    videoAnalysis: {
      duration: Number, // seconds
      frameRate: Number,
      resolution: { width: Number, height: Number },
      codec: String,
      scenes: [{
        timestamp: Number,
        description: String,
        detectedObjects: [String]
      }],
      audioExtracted: Boolean,
      motionAnalysis: mongoose.Schema.Types.Mixed
    },
    
    // Audio Analysis
    audioAnalysis: {
      duration: Number,
      sampleRate: Number,
      channels: Number,
      bitDepth: Number,
      speechToText: String,
      backgroundNoise: { type: Number, min: 0, max: 100 },
      speakerCount: Number,
      language: String,
      voiceMatching: [{
        speakerId: String,
        confidence: { type: Number, min: 0, max: 100 }
      }]
    }
  },
  
  // Document Analysis
  documentAnalysis: {
    documentType: { type: String, enum: ['pdf', 'word', 'excel', 'powerpoint', 'text', 'email'] },
    pages: Number,
    textExtracted: String,
    ocrAccuracy: { type: Number, min: 0, max: 100 },
    language: String,
    structure: {
      headers: [String],
      tables: Number,
      images: Number,
      links: [String]
    },
    securityAnalysis: {
      encrypted: Boolean,
      passwordProtected: Boolean,
      digitalSignature: Boolean,
      watermarkDetected: Boolean
    }
  },
  
  // Social Media and Digital Communication
  digitalCommunication: {
    platform: { type: String, enum: ['email', 'facebook', 'twitter', 'instagram', 'linkedin', 'whatsapp', 'telegram', 'other'] },
    sender: String,
    recipient: [String],
    timestamp: Date,
    messageContent: String,
    attachments: [String],
    metadataExtracted: mongoose.Schema.Types.Mixed,
    encryption: { type: String, enum: ['none', 'end_to_end', 'pgp', 'other'] }
  },
  
  // Blockchain and Cryptocurrency Evidence
  blockchainEvidence: {
    blockchainType: { type: String, enum: ['bitcoin', 'ethereum', 'other_crypto', 'smart_contract'] },
    transactionHash: String,
    walletAddresses: [String],
    amount: Number,
    timestamp: Date,
    blockNumber: Number,
    smartContractAddress: String,
    contractCode: String,
    gasUsed: Number
  },
  
  // AI-Powered Content Analysis
  contentAnalysis: {
    sentimentScore: { type: Number, min: -1, max: 1 },
    emotionAnalysis: [{
      emotion: { type: String, enum: ['joy', 'anger', 'fear', 'sadness', 'surprise', 'disgust'] },
      confidence: { type: Number, min: 0, max: 100 }
    }],
    topicModeling: [String],
    entityRecognition: [{
      entity: String,
      type: { type: String, enum: ['person', 'organization', 'location', 'money', 'date'] },
      confidence: { type: Number, min: 0, max: 100 }
    }],
    relationshipMapping: mongoose.Schema.Types.Mixed,
    patternDetection: [String]
  },
  
  // Evidence Quality and Reliability
  evidenceQuality: {
    reliabilityScore: { type: Number, min: 0, max: 100 },
    authenticityScore: { type: Number, min: 0, max: 100 },
    chainOfCustodyScore: { type: Number, min: 0, max: 100 },
    technicalQualityScore: { type: Number, min: 0, max: 100 },
    contextualRelevanceScore: { type: Number, min: 0, max: 100 },
    overallQualityScore: { type: Number, min: 0, max: 100 }
  },
  
  // Legal Relevance and Admissibility
  legalAnalysis: {
    relevanceScore: { type: Number, min: 0, max: 100 },
    admissibilityStatus: {
      type: String,
      enum: ['admissible', 'inadmissible', 'conditional', 'pending_review', 'objection_raised'],
      default: 'pending_review'
    },
    exclusionReasons: [String],
    foundationRequired: [String],
    expertWitnessNeeded: Boolean,
    suppressionMotion: {
      filed: Boolean,
      status: String,
      reason: String
    }
  },
  
  // Processing and Analysis Status
  processingStatus: {
    currentStage: {
      type: String,
      enum: ['collected', 'hashed', 'classified', 'analyzed', 'verified', 'ready_for_trial', 'archived'],
      default: 'collected'
    },
    completionPercentage: { type: Number, min: 0, max: 100, default: 0 },
    nextSteps: [String],
    blockedBy: [String],
    estimatedCompletion: Date
  },
  
  // Integration and Sharing
  integrations: {
    forensicTools: [String],
    analysisSoftware: [String],
    cloudStorage: String,
    sharingPermissions: [String],
    exportFormats: [String]
  },
  
  // Metadata
  metadata: {
    createdBy: String,
    assignedAnalyst: String,
    priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
    tags: [String],
    notes: String,
    department: String,
    jurisdiction: String
  }
}, {
  timestamps: true,
  collection: 'evidence_classification'
});

// Indexes for performance and search
EvidenceClassificationSchema.index({ evidenceId: 1 });
EvidenceClassificationSchema.index({ caseId: 1 });
EvidenceClassificationSchema.index({ 'aiClassification.primaryCategory': 1 });
EvidenceClassificationSchema.index({ 'chainOfCustody.hashVerificationStatus': 1 });
EvidenceClassificationSchema.index({ 'evidenceQuality.overallQualityScore': -1 });
EvidenceClassificationSchema.index({ createdAt: -1 });
EvidenceClassificationSchema.index({ 'processingStatus.currentStage': 1 });

// Virtual for evidence status
EvidenceClassificationSchema.virtual('evidenceStatus').get(function() {
  const status = this.processingStatus?.currentStage;
  const quality = this.evidenceQuality?.overallQualityScore || 0;
  
  if (status === 'ready_for_trial' && quality >= 80) return 'trial_ready';
  if (status === 'analyzed' && quality >= 60) return 'analyzed';
  if (status === 'classified') return 'classified';
  if (status === 'collected') return 'collected';
  return 'processing';
});

// Method to verify chain of custody
EvidenceClassificationSchema.methods.verifyChainOfCustody = async function() {
  // Implementation would involve recalculating hash and comparing with original
  // This is a simplified version
  const currentHash = await this.calculateCurrentHash();
  this.chainOfCustody.currentHash = currentHash;
  this.chainOfCustody.hashVerificationStatus = 
    currentHash === this.chainOfCustody.originalHash ? 'verified' : 'mismatch';
  
  return this.chainOfCustody.hashVerificationStatus === 'verified';
};

// Method to calculate overall quality score
EvidenceClassificationSchema.methods.calculateOverallQuality = function() {
  const quality = this.evidenceQuality;
  if (!quality) return 0;
  
  const weights = {
    reliabilityScore: 0.25,
    authenticityScore: 0.25,
    chainOfCustodyScore: 0.20,
    technicalQualityScore: 0.15,
    contextualRelevanceScore: 0.15
  };
  
  let totalScore = 0;
  let totalWeight = 0;
  
  for (const [metric, weight] of Object.entries(weights)) {
    if (quality[metric] !== undefined) {
      totalScore += quality[metric] * weight;
      totalWeight += weight;
    }
  }
  
  return totalWeight > 0 ? totalScore / totalWeight : 0;
};

// Static method for batch evidence processing
EvidenceClassificationSchema.statics.processBatchEvidence = async function(evidenceItems) {
  const results = [];
  
  for (const evidence of evidenceItems) {
    try {
      const newEvidence = new this(evidence);
      await newEvidence.save();
      
      // Trigger AI classification (placeholder for actual AI processing)
      await newEvidence.triggerAIClassification();
      
      results.push({ success: true, data: newEvidence });
    } catch (error) {
      results.push({ success: false, error: error.message });
    }
  }
  
  return results;
};

// Pre-save middleware for quality calculations
EvidenceClassificationSchema.pre('save', function(next) {
  // Calculate overall quality score
  this.evidenceQuality.overallQualityScore = this.calculateOverallQuality();
  
  // Update processing completion percentage
  const stages = ['collected', 'hashed', 'classified', 'analyzed', 'verified'];
  const currentStageIndex = stages.indexOf(this.processingStatus.currentStage);
  this.processingStatus.completionPercentage = 
    currentStageIndex >= 0 ? ((currentStageIndex + 1) / stages.length) * 100 : 0;
  
  next();
});

module.exports = mongoose.model('EvidenceClassification', EvidenceClassificationSchema);