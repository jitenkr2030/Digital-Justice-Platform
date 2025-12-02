const mongoose = require('mongoose');

const IntegrationSystemsSchema = new mongoose.Schema({
  systemId: { type: String, required: true, unique: true },
  systemName: { type: String, required: true },
  systemType: { 
    type: String, 
    required: true, 
    enum: [
      'government_aadhaar',
      'government_gst', 
      'government_rbi_banking',
      'government_ncrb',
      'government_cctns',
      'government_ecourts',
      'international_interpol',
      'international_europol',
      'international_unodc',
      'certification_iso27001'
    ]
  },
  integrationStatus: {
    type: String,
    enum: ['active', 'inactive', 'pending', 'maintenance', 'failed'],
    default: 'pending'
  },
  connectionDetails: {
    endpointUrl: { type: String, required: true },
    authenticationType: {
      type: String,
      enum: ['api_key', 'oauth2', 'jwt', 'certificates', 'biometric', 'multi_factor'],
      required: true
    },
    securityLevel: {
      type: String,
      enum: ['basic', 'enhanced', 'government_grade', '最高级别'],
      default: 'enhanced'
    },
    encryptionAlgorithm: { type: String, default: 'AES-256' },
    digitalCertificate: String,
    webhookUrls: [String],
    apiVersion: { type: String, required: true },
    rateLimits: {
      requestsPerMinute: { type: Number, default: 100 },
      requestsPerHour: { type: Number, default: 1000 },
      requestsPerDay: { type: Number, default: 10000 }
    }
  },
  dataMapping: {
    requestSchema: mongoose.Schema.Types.Mixed,
    responseSchema: mongoose.Schema.Types.Mixed,
    fieldMappings: [{
      localField: String,
      externalField: String,
      transformation: String,
      dataType: String,
      required: Boolean
    }],
    validationRules: mongoose.Schema.Types.Mixed
  },
  complianceStandards: [{
    standardName: {
      type: String,
      enum: ['ISO27001', 'UNODC', 'GDPR', 'UIDAI', 'RBI_GUIDELINES', 'FATF', 'PCI_DSS']
    },
    complianceLevel: { type: String, enum: ['full', 'partial', 'in_progress'] },
    lastAudit: Date,
    auditResults: mongoose.Schema.Types.Mixed,
    nextAudit: Date
  }],
  performanceMetrics: {
    averageResponseTime: { type: Number, default: 0 }, // milliseconds
    successRate: { type: Number, default: 100 }, // percentage
    uptime: { type: Number, default: 100 }, // percentage
    totalRequests: { type: Number, default: 0 },
    failedRequests: { type: Number, default: 0 },
    lastHealthCheck: Date,
    healthCheckFrequency: { type: String, default: '5m' }
  },
  errorHandling: {
    retryPolicy: {
      maxRetries: { type: Number, default: 3 },
      backoffStrategy: { type: String, enum: ['linear', 'exponential', 'fixed'], default: 'exponential' },
      baseDelay: { type: Number, default: 1000 } // milliseconds
    },
    circuitBreaker: {
      enabled: { type: Boolean, default: true },
      failureThreshold: { type: Number, default: 5 },
      timeout: { type: Number, default: 60000 } // milliseconds
    },
    errorCodes: mongoose.Schema.Types.Mixed
  },
  auditTrail: {
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    createdAt: { type: Date, default: Date.now },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedAt: Date,
    blockchainHash: String,
    version: { type: Number, default: 1 }
  }
}, {
  timestamps: true,
  collection: 'integration_systems'
});

// Indexes for performance
IntegrationSystemsSchema.index({ systemType: 1 });
IntegrationSystemsSchema.index({ integrationStatus: 1 });
IntegrationSystemsSchema.index({ 'performanceMetrics.uptime': -1 });
IntegrationSystemsSchema.index({ 'performanceMetrics.averageResponseTime': 1 });

// Pre-save middleware for audit trail
IntegrationSystemsSchema.pre('save', function(next) {
  if (this.isNew) {
    this.auditTrail.createdAt = new Date();
  } else {
    this.auditTrail.updatedAt = new Date();
  }
  next();
});

// Method to calculate performance score
IntegrationSystemsSchema.methods.calculatePerformanceScore = function() {
  const { uptime, successRate, averageResponseTime } = this.performanceMetrics;
  
  // Weighted scoring: 40% uptime, 40% success rate, 20% response time
  const uptimeScore = Math.min(uptime, 100) * 0.4;
  const successScore = Math.min(successRate, 100) * 0.4;
  
  // Response time score (inverse relationship - lower is better)
  const responseTimeScore = Math.max(0, (1000 - Math.min(averageResponseTime, 1000)) / 1000) * 20;
  
  return Math.round(uptimeScore + successScore + responseTimeScore);
};

// Method to check if system is healthy
IntegrationSystemsSchema.methods.isHealthy = function() {
  return this.integrationStatus === 'active' && 
         this.performanceMetrics.uptime >= 95 && 
         this.performanceMetrics.successRate >= 98;
};

// Static method to find systems by type
IntegrationSystemsSchema.statics.findBySystemType = function(type) {
  return this.find({ systemType: type });
};

// Static method to get performance summary
IntegrationSystemsSchema.statics.getPerformanceSummary = async function() {
  const systems = await this.find();
  
  return systems.reduce((summary, system) => {
    const score = system.calculatePerformanceScore();
    
    if (score >= 90) summary.excellent++;
    else if (score >= 75) summary.good++;
    else if (score >= 60) summary.average++;
    else summary.poor++;
    
    return summary;
  }, { excellent: 0, good: 0, average: 0, poor: 0 });
};

module.exports = mongoose.model('IntegrationSystems', IntegrationSystemsSchema);