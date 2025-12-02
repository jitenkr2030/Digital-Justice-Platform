const mongoose = require('mongoose');

const DashboardConfigSchema = new mongoose.Schema({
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
  type: {
    type: String,
    enum: ['admin', 'judge', 'lawyer', 'police', 'public'],
    required: true
  },
  config: {
    widgets: [{
      widgetId: String,
      widgetType: {
        type: String,
        enum: ['chart', 'metric', 'table', 'map', 'gauge', 'list']
      },
      title: String,
      dataSource: String,
      position: {
        x: Number,
        y: Number,
        width: Number,
        height: Number
      },
      settings: mongoose.Schema.Types.Mixed
    }],
    refreshInterval: {
      type: Number,
      default: 300000 // 5 minutes in milliseconds
    },
    permissions: [String]
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  tags: [String],
  metadata: {
    version: {
      type: Number,
      default: 1
    },
    lastModified: Date,
    customFields: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true
});

const DashboardDataSchema = new mongoose.Schema({
  dashboardId: {
    type: String,
    required: true
  },
  dataType: {
    type: String,
    enum: ['real-time', 'historical', 'aggregated', 'predicted'],
    required: true
  },
  timeRange: {
    start: Date,
    end: Date,
    granularity: {
      type: String,
      enum: ['hour', 'day', 'week', 'month', 'quarter', 'year']
    }
  },
  metrics: [{
    metricId: String,
    metricName: String,
    value: mongoose.Schema.Types.Mixed,
    unit: String,
    change: {
      absolute: mongoose.Schema.Types.Mixed,
      percentage: mongoose.Schema.Types.Mixed
    },
    trend: {
      direction: {
        type: String,
        enum: ['up', 'down', 'stable']
      },
      strength: {
        type: String,
        enum: ['strong', 'moderate', 'weak']
      }
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  dataPoints: [mongoose.Schema.Types.Mixed],
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  nextUpdate: Date,
  errorLog: [{
    timestamp: Date,
    error: String,
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical']
    }
  }]
}, {
  timestamps: true
});

// Indexes for performance
DashboardConfigSchema.index({ dashboardId: 1 });
DashboardConfigSchema.index({ type: 1, isActive: 1 });
DashboardDataSchema.index({ dashboardId: 1, dataType: 1 });
DashboardDataSchema.index({ 'timeRange.start': 1, 'timeRange.end': 1 });
DashboardDataSchema.index({ lastUpdated: 1 });

// Virtual for full dashboard data
DashboardConfigSchema.virtual('data', {
  ref: 'DashboardData',
  localField: 'dashboardId',
  foreignField: 'dashboardId'
});

DashboardConfigSchema.pre('save', function(next) {
  if (this.isModified()) {
    this.metadata.lastModified = new Date();
  }
  next();
});

const AnalyticsDashboard = mongoose.model('AnalyticsDashboard', DashboardConfigSchema);
const DashboardData = mongoose.model('DashboardData', DashboardDataSchema);

module.exports = {
  AnalyticsDashboard,
  DashboardData
};