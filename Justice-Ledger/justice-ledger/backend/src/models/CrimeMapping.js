const mongoose = require('mongoose');

const CrimePatternSchema = new mongoose.Schema({
  patternId: {
    type: String,
    required: true,
    unique: true
  },
  patternType: {
    type: String,
    enum: ['hotspot', 'trend', 'cluster', 'distribution', 'temporal'],
    required: true
  },
  analysisType: {
    type: String,
    enum: ['statistical', 'machine_learning', 'geographic', 'temporal'],
    required: true
  },
  location: {
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true,
      index: '2dsphere'
    },
    address: String,
    district: String,
    city: String,
    state: String,
    country: {
      type: String,
      default: 'India'
    },
    geofence: {
      radius: Number, // in meters
      polygon: [[Number]] // array of [longitude, latitude] coordinates
    }
  },
  timeRange: {
    start: Date,
    end: Date,
    timeZone: {
      type: String,
      default: 'Asia/Kolkata'
    }
  },
  crimeData: {
    totalIncidents: {
      type: Number,
      required: true
    },
    crimeTypes: [{
      type: {
        type: String,
        enum: ['theft', 'assault', 'fraud', 'cybercrime', 'domestic_violence', 
               'drug_trafficking', 'property_damage', 'vandalism', 'burglary', 
               'murder', 'rape', 'kidnapping', 'cyber_fraud', 'money_laundering',
               'corruption', 'other']
      },
      count: Number,
      percentage: Number
    }],
    severity: {
      low: Number,
      medium: Number,
      high: Number,
      critical: Number
    },
    demographics: {
      ageGroups: {
        '0-18': Number,
        '19-25': Number,
        '26-35': Number,
        '36-45': Number,
        '46-60': Number,
        '60+': Number
      },
      genderDistribution: {
        male: Number,
        female: Number,
        other: Number
      }
    }
  },
  patterns: {
    temporalPatterns: {
      hourly: [Number], // 24 values for each hour
      daily: [Number], // 7 values for each day of week
      monthly: [Number], // 12 values for each month
      seasonal: [Number] // 4 values for each season
    },
    spatialPatterns: {
      density: Number,
      spread: Number,
      hotspots: [{
        coordinates: [Number],
        intensity: Number,
        radius: Number
      }]
    },
    correlationPatterns: [{
      pattern: String,
      correlation: Number,
      significance: Number
    }]
  },
  insights: {
    riskScore: {
      type: Number,
      min: 0,
      max: 10
    },
    recommendations: [String],
    alerts: [{
      level: {
        type: String,
        enum: ['info', 'warning', 'critical']
      },
      message: String,
      timestamp: Date
    }],
    trendAnalysis: {
      direction: {
        type: String,
        enum: ['increasing', 'decreasing', 'stable', 'fluctuating']
      },
      confidence: Number,
      forecastDays: Number
    }
  },
  dataQuality: {
    completeness: Number, // 0-1
    accuracy: Number, // 0-1
    timeliness: Number, // 0-1
    consistency: Number // 0-1
  },
  analyst: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewStatus: {
    type: String,
    enum: ['draft', 'review', 'approved', 'published'],
    default: 'draft'
  },
  blockchain: {
    chainHash: String,
    blockNumber: Number,
    timestamp: Date
  },
  auditTrail: [{
    action: String,
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    details: String
  }]
}, {
  timestamps: true
});

const CrimeHeatMapSchema = new mongoose.Schema({
  heatmapId: {
    type: String,
    required: true,
    unique: true
  },
  mapName: String,
  type: {
    type: String,
    enum: ['real_time', 'predictive', 'historical', 'comparison'],
    required: true
  },
  geographicArea: {
    boundary: {
      type: String,
      enum: ['city', 'district', 'state', 'custom'],
      required: true
    },
    coordinates: [[Number]], // polygon coordinates
    center: [Number], // [longitude, latitude]
    zoomLevel: Number,
    area: Number // in square kilometers
  },
  timeParameters: {
    period: {
      type: String,
      enum: ['hour', 'day', 'week', 'month', 'quarter', 'year', 'custom'],
      required: true
    },
    startDate: Date,
    endDate: Date,
    interval: Number // in minutes/hours/days based on period
  },
  heatData: {
    gridResolution: {
      type: Number,
      default: 0.01 // degrees
    },
    intensityPoints: [{
      coordinates: [Number],
      intensity: Number, // 0-100
      crimeScore: Number,
      timestamp: Date,
      contributingFactors: [String]
    }],
    maximumIntensity: Number,
    averageIntensity: Number
  },
  predictions: {
    aiModel: {
      type: String,
      version: String,
      accuracy: Number,
      lastTrained: Date
    },
    forecastHorizon: Number, // days ahead
    predictedHotspots: [{
      coordinates: [Number],
      predictedIntensity: Number,
      confidence: Number,
      factors: [String]
    }],
    trendPrediction: {
      direction: String,
      magnitude: Number,
      probability: Number
    }
  },
  filters: {
    crimeTypes: [String],
    severityLevels: [String],
    timeFilters: {
      hours: [Number],
      days: [Number],
      months: [Number]
    },
    demographicFilters: mongoose.Schema.Types.Mixed
  },
  layerConfig: {
    baseMap: {
      type: String,
      default: 'openstreetmap'
    },
    overlays: [{
      name: String,
      type: {
        type: String,
        enum: ['heatmap', 'markers', 'polygons', 'choropleth']
      },
      opacity: Number,
      visible: Boolean
    }],
    legend: {
      title: String,
      colors: [{
        value: Number,
        color: String,
        label: String
      }]
    }
  },
  dataSources: [{
    sourceType: {
      type: String,
      enum: ['police_reports', 'court_cases', 'citizen_reports', 'social_media', 'news']
    },
    sourceId: String,
    lastSync: Date,
    reliability: Number
  }],
  sharing: {
    isPublic: {
      type: Boolean,
      default: false
    },
    accessibleBy: [{
      type: {
        type: String,
        enum: ['user', 'role', 'department', 'public']
      },
      id: String
    }],
    exportFormats: [String]
  },
  analyst: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  status: {
    type: String,
    enum: ['generating', 'active', 'archived', 'error'],
    default: 'generating'
  }
}, {
  timestamps: true
});

// Indexes
CrimePatternSchema.index({ 'location.coordinates': '2dsphere' });
CrimePatternSchema.index({ patternType: 1 });
CrimePatternSchema.index({ 'timeRange.start': 1, 'timeRange.end': 1 });
CrimePatternSchema.index({ reviewStatus: 1 });

CrimeHeatMapSchema.index({ 'geographicArea.center': '2dsphere' });
CrimeHeatMapSchema.index({ type: 1, status: 1 });
CrimeHeatMapSchema.index({ analyst: 1 });

module.exports = {
  CrimePattern: mongoose.model('CrimePattern', CrimePatternSchema),
  CrimeHeatMap: mongoose.model('CrimeHeatMap', CrimeHeatMapSchema)
};