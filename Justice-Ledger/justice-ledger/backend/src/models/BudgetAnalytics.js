const mongoose = require('mongoose');

const BudgetSchema = new mongoose.Schema({
  budgetId: {
    type: String,
    required: true,
    unique: true
  },
  fiscalYear: {
    type: String,
    required: true // Format: "2024-2025"
  },
  department: {
    type: String,
    enum: ['court_administration', 'police', 'prosecution', 'legal_aid', 
           'probation', 'corrections', 'infrastructure', 'technology', 'training'],
    required: true
  },
  budgetType: {
    type: String,
    enum: ['operational', 'capital', 'development', 'emergency', 'grant'],
    required: true
  },
  status: {
    type: String,
    enum: ['draft', 'proposed', 'approved', 'active', 'suspended', 'closed'],
    default: 'draft'
  },
  amount: {
    allocated: {
      type: Number,
      required: true
    },
    spent: {
      type: Number,
      default: 0
    },
    committed: {
      type: Number,
      default: 0
    },
    available: {
      type: Number,
      required: true
    }
  },
  categories: [{
    category: String,
    subcategory: String,
    allocated: Number,
    spent: Number,
    remaining: Number,
    percentage: Number,
    variance: Number // actual vs budgeted
  }],
  timeline: {
    startDate: Date,
    endDate: Date,
    quarterlyBreakdown: [{
      quarter: String,
      allocation: Number,
      target: Number,
      actual: Number,
      variance: Number
    }]
  },
  justification: {
    objectives: [String],
    needs: [String],
    expectedOutcomes: [String],
    performanceIndicators: [String]
  },
  approvals: [{
    level: String,
    approver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    status: String,
    comments: String,
    timestamp: Date
  }],
  controls: {
    spendingLimits: mongoose.Schema.Types.Mixed,
    approvalThresholds: mongoose.Schema.Types.Mixed,
    freezePeriods: [Date],
    requiredDocuments: [String]
  },
  reporting: {
    frequency: {
      type: String,
      enum: ['weekly', 'monthly', 'quarterly', 'annually']
    },
    nextReport: Date,
    recipients: [String],
    format: String
  }
}, {
  timestamps: true
});

const ExpenseTrackingSchema = new mongoose.Schema({
  expenseId: {
    type: String,
    required: true,
    unique: true
  },
  budgetId: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['salary', 'benefits', 'equipment', 'maintenance', 'travel', 
           'training', 'supplies', 'utilities', 'infrastructure', 'technology',
           'legal', 'security', 'transport', 'other'],
    required: true
  },
  subcategory: String,
  description: {
    type: String,
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'INR'
  },
  date: {
    type: Date,
    required: true
  },
  vendor: {
    name: String,
    contact: String,
    taxId: String,
    paymentTerms: String
  },
  payment: {
    method: {
      type: String,
      enum: ['cash', 'cheque', 'bank_transfer', 'credit_card', 'online']
    },
    reference: String,
    status: {
      type: String,
      enum: ['pending', 'approved', 'paid', 'rejected', 'refunded'],
      default: 'pending'
    },
    date: Date,
    notes: String
  },
  approvals: [{
    approver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    level: String,
    status: String,
    comments: String,
    timestamp: Date
  }],
  documentation: {
    invoice: String,
    receipt: String,
    supportingDocs: [String],
    notes: String
  },
  analysis: {
    budgetVariance: Number,
    costPerUnit: Number,
    roi: Number,
    savings: Number,
    efficiency: Number
  },
  recurring: {
    isRecurring: {
      type: Boolean,
      default: false
    },
    frequency: String,
    nextDue: Date,
    totalCost: Number
  }
}, {
  timestamps: true
});

const CostAnalysisSchema = new mongoose.Schema({
  analysisId: {
    type: String,
    required: true,
    unique: true
  },
  analysisType: {
    type: String,
    enum: ['departmental', 'project', 'comparison', 'trend', 'predictive'],
    required: true
  },
  scope: {
    departments: [String],
    timePeriod: {
      startDate: Date,
      endDate: Date
    },
    categories: [String]
  },
  metrics: {
    totalCost: Number,
    costPerCase: Number,
    costPerCitizen: Number,
    costPerEmployee: Number,
    costEfficiency: Number,
    budgetUtilization: Number,
    varianceAnalysis: mongoose.Schema.Types.Mixed
  },
  breakdown: {
    byCategory: mongoose.Schema.Types.Mixed,
    byDepartment: mongoose.Schema.Types.Mixed,
    byTime: mongoose.Schema.Types.Mixed,
    byProject: mongoose.Schema.Types.Mixed
  },
  trends: {
    historicalComparison: [{
      period: String,
      cost: Number,
      efficiency: Number
    }],
    growthRate: Number,
    seasonality: mongoose.Schema.Types.Mixed,
    projections: mongoose.Schema.Types.Mixed
  },
  optimization: {
    potentialSavings: Number,
    efficiencyGains: Number,
    recommendations: [{
      area: String,
      currentCost: Number,
      optimizedCost: Number,
      savings: Number,
      implementation: String
    }],
    alternatives: mongoose.Schema.Types.Mixed
  },
  benchmarking: {
    internal: mongoose.Schema.Types.Mixed,
    external: mongoose.Schema.Types.Mixed,
    industry: mongoose.Schema.Types.Mixed
  },
  alerts: [{
    type: {
      type: String,
      enum: ['budget_overrun', 'unusual_pattern', 'efficiency_drop', 'saving_opportunity']
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical']
    },
    message: String,
    recommendation: String
  }],
  reports: [{
    reportId: String,
    format: String,
    generated: Date,
    recipients: [String]
  }]
}, {
  timestamps: true
});

const RevenueTrackingSchema = new mongoose.Schema({
  revenueId: {
    type: String,
    required: true,
    unique: true
  },
  source: {
    type: String,
    enum: ['court_fees', 'fines', 'grants', 'subscriptions', 'training_fees',
           'equipment_rental', 'consulting', 'other'],
    required: true
  },
  description: String,
  amount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'INR'
  },
  date: {
    type: Date,
    required: true
  },
  case: {
    caseId: String,
    relatedParties: [String]
  },
  collection: {
    method: {
      type: String,
      enum: ['cash', 'cheque', 'bank_transfer', 'online', 'card']
    },
    reference: String,
    bank: String,
    account: String,
    status: {
      type: String,
      enum: ['pending', 'collected', 'deposited', 'adjusted'],
      default: 'pending'
    },
    collectedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  allocation: {
    budgetId: String,
    account: String,
    category: String,
    subcategory: String
  },
  penalties: {
    interest: Number,
    penalty: Number,
    waiver: Number,
    totalPenalty: Number
  },
  documentation: {
    receipt: String,
    bankSlip: String,
    supportingDocs: [String]
  }
}, {
  timestamps: true
});

// Indexes
BudgetSchema.index({ budgetId: 1 });
BudgetSchema.index({ fiscalYear: 1, department: 1 });
BudgetSchema.index({ status: 1 });
BudgetSchema.index({ 'timeline.startDate': 1, 'timeline.endDate': 1 });

ExpenseTrackingSchema.index({ expenseId: 1 });
ExpenseTrackingSchema.index({ budgetId: 1 });
ExpenseTrackingSchema.index({ category: 1, date: 1 });
ExpenseTrackingSchema.index({ 'payment.status': 1 });

CostAnalysisSchema.index({ analysisId: 1 });
CostAnalysisSchema.index({ analysisType: 1 });
CostAnalysisSchema.index({ 'scope.timePeriod.startDate': 1, 'scope.timePeriod.endDate': 1 });

RevenueTrackingSchema.index({ revenueId: 1 });
RevenueTrackingSchema.index({ source: 1, date: 1 });
RevenueTrackingSchema.index({ 'case.caseId': 1 });

module.exports = {
  Budget: mongoose.model('Budget', BudgetSchema),
  ExpenseTracking: mongoose.model('ExpenseTracking', ExpenseTrackingSchema),
  CostAnalysis: mongoose.model('CostAnalysis', CostAnalysisSchema),
  RevenueTracking: mongoose.model('RevenueTracking', RevenueTrackingSchema)
};