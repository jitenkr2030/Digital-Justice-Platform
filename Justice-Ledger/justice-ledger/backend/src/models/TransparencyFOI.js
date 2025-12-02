const mongoose = require('mongoose');

const TransparencyDashboardSchema = new mongoose.Schema({
  dashboardId: {
    type: String,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true
  },
  description: String,
  category: {
    type: String,
    enum: ['court_performance', 'crime_statistics', 'budget_transparency', 
           'case_disposal', 'public_safety', 'justice_delivery', 'infrastructure'],
    required: true
  },
  visibility: {
    type: String,
    enum: ['public', 'restricted', 'authenticated'],
    default: 'public'
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'maintenance', 'archived'],
    default: 'active'
  },
  data: {
    metrics: [{
      metricId: String,
      name: String,
      value: mongoose.Schema.Types.Mixed,
      unit: String,
      lastUpdated: Date,
      frequency: {
        type: String,
        enum: ['real_time', 'daily', 'weekly', 'monthly', 'quarterly', 'annually']
      }
    }],
    charts: [{
      chartId: String,
      type: {
        type: String,
        enum: ['line', 'bar', 'pie', 'heatmap', 'scatter', 'gauge']
      },
      title: String,
      data: mongoose.Schema.Types.Mixed,
      configuration: mongoose.Schema.Types.Mixed
    }],
    tables: [{
      tableId: String,
      title: String,
      headers: [String],
      data: [[mongoose.Schema.Types.Mixed]],
      pagination: Boolean,
      sorting: Boolean
    }],
    maps: [{
      mapId: String,
      type: {
        type: String,
        enum: ['choropleth', 'heatmap', 'markers', 'cluster']
      },
      data: mongoose.Schema.Types.Mixed,
      configuration: mongoose.Schema.Types.Mixed
    }]
  },
  filters: {
    timeRange: {
      options: [String],
      default: String
    },
    geographic: {
      levels: [String],
      defaultLevel: String
    },
    categories: [String],
    demographics: mongoose.Schema.Types.Mixed
  },
  aggregation: {
    level: {
      type: String,
      enum: ['national', 'state', 'district', 'court', 'police_station']
    },
    granularity: {
      type: String,
      enum: ['hour', 'day', 'week', 'month', 'quarter', 'year']
    },
    grouping: [String],
    calculations: [String]
  },
  accessibility: {
    compliance: {
      wcag: String,
      section508: Boolean,
      ada: Boolean
    },
    features: [String],
    languages: [String],
    formats: [String]
  },
  analytics: {
    views: {
      total: {
        type: Number,
        default: 0
      },
      unique: {
        type: Number,
        default: 0
      },
      trends: [{
        date: Date,
        views: Number
      }]
    },
    engagement: {
      avgTime: Number,
      bounceRate: Number,
      interactions: Number
    },
    feedback: [{
      user: String,
      rating: Number,
      comment: String,
      date: Date
    }]
  },
  maintenance: {
    lastUpdate: Date,
    nextUpdate: Date,
    updateFrequency: String,
    dataSource: String,
    dataQuality: {
      completeness: Number,
      accuracy: Number,
      timeliness: Number
    }
  },
  sharing: {
    download: {
      allowed: Boolean,
      formats: [String]
    },
    embed: {
      allowed: Boolean,
      iframe: Boolean,
      api: Boolean
    },
    social: {
      allowed: Boolean,
      platforms: [String]
    }
  },
  blockchain: {
    chainHash: String,
    blockNumber: Number,
    timestamp: Date,
    immutable: Boolean
  },
  approval: {
    approved: Boolean,
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    approvedAt: Date,
    expiry: Date
  },
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

const PublicStatisticsSchema = new mongoose.Schema({
  statsId: {
    type: String,
    required: true,
    unique: true
  },
  category: {
    type: String,
    enum: ['crime', 'courts', 'police', 'justice', 'demographics', 'budget', 'performance'],
    required: true
  },
  subcategory: String,
  title: {
    type: String,
    required: true
  },
  description: String,
  data: {
    value: mongoose.Schema.Types.Mixed,
    unit: String,
    format: String,
    calculation: String
  },
  metadata: {
    source: String,
    methodology: String,
    sampleSize: Number,
    confidence: Number,
    limitations: [String]
  },
  temporal: {
    period: {
      type: String,
      enum: ['instant', 'daily', 'weekly', 'monthly', 'quarterly', 'yearly'],
      required: true
    },
    startDate: Date,
    endDate: Date,
    lastUpdated: {
      type: Date,
      default: Date.now
    },
    nextUpdate: Date,
    frequency: String
  },
  geographic: {
    scope: {
      type: String,
      enum: ['national', 'state', 'district', 'local'],
      required: true
    },
    regions: [String],
    coordinates: [[Number]],
    granularity: String
  },
  aggregation: {
    level: String,
    method: String,
    breakdown: mongoose.Schema.Types.Mixed
  },
  trends: {
    historical: [{
      period: String,
      value: mongoose.Schema.Types.Mixed,
      change: mongoose.Schema.Types.Mixed
    }],
    projection: {
      nextPeriod: mongoose.Schema.Types.Mixed,
      confidence: Number,
      factors: [String]
    }
  },
  comparison: {
    peerRegions: mongoose.Schema.Types.Mixed,
    nationalAverage: mongoose.Schema.Types.Mixed,
    benchmarks: mongoose.Schema.Types.Mixed
  },
  visualization: {
    chart: {
      type: String,
      data: mongoose.Schema.Types.Mixed,
      configuration: mongoose.Schema.Types.Mixed
    },
    map: {
      type: String,
      data: mongoose.Schema.Types.Mixed,
      style: mongoose.Schema.Types.Mixed
    }
  },
  quality: {
    reliability: Number,
    accuracy: Number,
    completeness: Number,
    timeliness: Number,
    issues: [String]
  },
  usage: {
    views: Number,
    downloads: Number,
    apiCalls: Number,
    lastAccessed: Date
  },
  compliance: {
    privacy: {
      anonymized: Boolean,
      aggregation: Boolean,
      suppression: Number
    },
    legal: {
      regulations: [String],
      permissions: [String],
      restrictions: [String]
    },
    sensitive: {
      type: String,
      enum: ['public', 'restricted', 'confidential', 'classified'],
      default: 'public'
    }
  }
}, {
  timestamps: true
});

const FreedomOfInformationSchema = new mongoose.Schema({
  rtiId: {
    type: String,
    required: true,
    unique: true
  },
  applicationNumber: {
    type: String,
    required: true,
    unique: true
  },
  applicant: {
    name: {
      type: String,
      required: true
    },
    address: {
      street: String,
      city: String,
      state: String,
      pincode: String,
      country: {
        type: String,
        default: 'India'
      }
    },
    contact: {
      phone: String,
      email: String
    },
    identity: {
      type: String,
      enum: ['citizen', 'journalist', 'organization', 'researcher', 'other'],
      required: true
    },
    verification: {
      verified: Boolean,
      verifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      verifiedAt: Date,
      documents: [String]
    }
  },
  request: {
    subject: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    category: {
      type: String,
      enum: ['administrative', 'financial', 'operational', 'policy', 'judicial', 'other'],
      required: true
    },
    urgency: {
      type: String,
      enum: ['normal', 'urgent', 'emergency'],
      default: 'normal'
    },
    department: {
      type: String,
      enum: ['court', 'police', 'prosecution', 'legal_aid', 'administration', 'other'],
      required: true
    },
    office: String,
    preferredFormat: {
      type: String,
      enum: ['physical', 'digital', 'email', 'both'],
      default: 'digital'
    }
  },
  information: {
    type: {
      type: String,
      enum: ['exempted', 'partially_exempted', 'public', 'not_available', 'to_be_determined'],
      required: true
    },
    classification: {
      level: String,
      reason: String,
      authority: String
    },
    exemptions: [{
      section: String,
      act: String,
      description: String,
      applicability: String
    }],
    partialDisclosure: {
      redacted: Boolean,
      reason: String,
      method: String
    }
  },
  processing: {
    status: {
      type: String,
      enum: ['received', 'acknowledged', 'transferred', 'processing', 'decision_pending', 
             'information_provided', 'rejected', 'closed', 'appeal'],
      default: 'received'
    },
    timeline: {
      received: {
        type: Date,
        required: true
      },
      acknowledged: Date,
      transferred: Date,
      decision: Date,
      provided: Date,
      closed: Date
    },
    deadline: {
      initial: Date,
      extended: Date,
      extensionReason: String,
      actual: Date
    },
    assigned: {
      officer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      section: String,
      assignedDate: Date
    }
  },
  decision: {
    outcome: {
      type: String,
      enum: ['approved', 'partially_approved', 'rejected', 'transferred'],
      required: true
    },
    reasoning: String,
    conditions: [String],
    fees: {
      amount: Number,
      paid: Boolean,
      paymentDate: Date,
      receipt: String
    },
    format: String,
    delivery: {
      method: String,
      address: String,
      date: Date,
      acknowledgment: String
    }
  },
  appeal: {
    filed: {
      type: Boolean,
      default: false
    },
    level: {
      type: String,
      enum: ['first', 'second']
    },
    applicationNumber: String,
    filedDate: Date,
    reasons: [String],
    status: String,
    decision: {
      date: Date,
      outcome: String,
      reasoning: String
    }
  },
  communication: [{
    type: {
      type: String,
      enum: ['ack', 'query', 'decision', 'rejection', 'transfer', 'extension', 'appeal']
    },
    date: {
      type: Date,
      default: Date.now
    },
    from: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    to: {
      type: String,
      enum: ['applicant', 'officer', 'authority', 'appellate']
    },
    subject: String,
    content: String,
    attachments: [String],
    read: Boolean,
    readDate: Date
  }],
  documentation: {
    original: String,
    acknowledgment: String,
    decision: String,
    information: String,
    receipts: [String],
    correspondence: [String]
  },
  automation: {
    aiClassification: {
      category: String,
      confidence: Number,
      confidenceThreshold: Number,
      reviewed: Boolean
    },
    autoResponse: {
      templates: [String],
      used: Boolean,
      humanReviewed: Boolean
    },
    processing: {
      automated: Boolean,
      step: String,
      nextStep: String
    }
  },
  compliance: {
    timeLimit: {
      met: Boolean,
      delayed: Number, // days
      reason: String
    },
    quality: {
      completeness: Number,
      accuracy: Number,
      clarity: Number
    },
    satisfaction: {
      rating: Number,
      feedback: String,
      followup: String
    }
  }
}, {
  timestamps: true
});

const PublicDataSchema = new mongoose.Schema({
  dataId: {
    type: String,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true
  },
  description: String,
  category: {
    type: String,
    enum: ['statistics', 'reports', 'documents', 'datasets', 'maps', 'visuals'],
    required: true
  },
  format: {
    type: String,
    enum: ['pdf', 'excel', 'csv', 'json', 'xml', 'image', 'video', 'interactive'],
    required: true
  },
  content: mongoose.Schema.Types.Mixed,
  metadata: {
    size: Number,
    pages: Number,
    version: String,
    language: {
      type: String,
      default: 'en'
    },
    tags: [String]
  },
  accessibility: {
    download: {
      allowed: Boolean,
      format: [String],
      sizeLimit: Number
    },
    api: {
      available: Boolean,
      endpoint: String,
      documentation: String,
      rateLimit: Number
    },
    embedding: {
      allowed: Boolean,
      iframe: Boolean,
      url: String
    }
  },
  data: {
    schema: mongoose.Schema.Types.Mixed,
    sample: mongoose.Schema.Types.Mixed,
    complete: mongoose.Schema.Types.Mixed,
    validation: [String]
  },
  licensing: {
    type: String,
    url: String,
    attribution: String,
    commercial: Boolean,
    modifications: String,
    redistribution: String
  },
  quality: {
    completeness: Number,
    accuracy: Number,
    timeliness: Number,
    consistency: Number,
    lastValidated: Date,
    issues: [String]
  },
  usage: {
    downloads: Number,
    views: Number,
    apiCalls: Number,
    lastAccessed: Date,
    trending: Boolean
  },
  privacy: {
    anonymized: Boolean,
    aggregated: Boolean,
    personalData: Boolean,
    sensitive: Boolean
  },
  maintenance: {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    lastUpdated: Date,
    nextUpdate: Date,
    updateFrequency: String,
    versionHistory: [{
      version: String,
      date: Date,
      changes: [String]
    }]
  }
}, {
  timestamps: true
});

// Indexes
TransparencyDashboardSchema.index({ dashboardId: 1 });
TransparencyDashboardSchema.index({ category: 1, visibility: 1 });
TransparencyDashboardSchema.index({ status: 1 });
TransparencyDashboardSchema.index({ 'metadata.lastUpdated': 1 });

PublicStatisticsSchema.index({ statsId: 1 });
PublicStatisticsSchema.index({ category: 1, subcategory: 1 });
PublicStatisticsSchema.index({ 'temporal.period': 1 });
PublicStatisticsSchema.index({ 'geographic.scope': 1 });
PublicStatisticsSchema.index({ 'lastUpdated': 1 });

FreedomOfInformationSchema.index({ rtiId: 1 });
FreedomOfInformationSchema.index({ applicationNumber: 1 });
FreedomOfInformationSchema.index({ 'request.category': 1, status: 1 });
FreedomOfInformationSchema.index({ 'processing.timeline.received': 1 });
FreedomOfInformationSchema.index({ 'applicant.identity': 1 });

PublicDataSchema.index({ dataId: 1 });
PublicDataSchema.index({ category: 1, format: 1 });
PublicDataSchema.index({ 'metadata.tags': 1 });
PublicDataSchema.index({ 'lastUpdated': 1 });

module.exports = {
  TransparencyDashboard: mongoose.model('TransparencyDashboard', TransparencyDashboardSchema),
  PublicStatistics: mongoose.model('PublicStatistics', PublicStatisticsSchema),
  FreedomOfInformation: mongoose.model('FreedomOfInformation', FreedomOfInformationSchema),
  PublicData: mongoose.model('PublicData', PublicDataSchema)
};