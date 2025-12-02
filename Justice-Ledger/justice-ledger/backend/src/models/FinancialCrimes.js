const mongoose = require('mongoose');

const FinancialTransactionSchema = new mongoose.Schema({
  transactionId: {
    type: String,
    required: true,
    unique: true
  },
  transactionHash: {
    type: String,
    required: true,
    unique: true
  },
  caseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FinancialCrimesCase',
    required: true
  },
  from: {
    address: String,
    accountNumber: String,
    bankName: String,
    country: String
  },
  to: {
    address: String,
    accountNumber: String,
    bankName: String,
    country: String
  },
  amount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    required: true
  },
  type: {
    type: String,
    enum: ['deposit', 'withdrawal', 'transfer', 'exchange', 'conversion'],
    required: true
  },
  exchangeRate: Number,
  fees: Number,
  description: String,
  riskFlags: [{
    flag: String,
    severity: {
      type: String,
      enum: ['low', 'medium', 'high']
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  kycStatus: {
    type: String,
    enum: ['verified', 'unverified', 'suspended', 'pending'],
    default: 'unverified'
  },
  sanctionsCheck: {
    status: {
      type: String,
      enum: ['clear', 'flagged', 'restricted']
    },
    list: [String],
    checkDate: Date
  },
  chainHash: String,
  blockNumber: Number,
  confirmations: Number
}, { timestamps: true });

const AssetFreezeSchema = new mongoose.Schema({
  freezeId: {
    type: String,
    required: true,
    unique: true
  },
  caseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FinancialCrimesCase',
    required: true
  },
  target: {
    type: {
      type: String,
      enum: ['account', 'wallet', 'property', 'business', 'individual'],
      required: true
    },
    identifier: {
      type: String,
      required: true
    },
    details: mongoose.Schema.Types.Mixed
  },
  freezeType: {
    type: String,
    enum: ['full', 'partial', 'temporal'],
    required: true
  },
  amount: Number,
  percentage: Number,
  duration: {
    type: Number, // in hours
    required: true
  },
  reason: {
    type: String,
    required: true
  },
  authority: {
    court: String,
    judge: String,
    orderNumber: String,
    issueDate: {
      type: Date,
      default: Date.now
    }
  },
  status: {
    type: String,
    enum: ['active', 'expired', 'cancelled', 'partial-release'],
    default: 'active'
  },
  chainHash: String,
  notifications: [{
    sentTo: String,
    method: String,
    timestamp: Date,
    status: String
  }]
}, { timestamps: true });

const FinancialCrimesCaseSchema = new mongoose.Schema({
  caseId: {
    type: String,
    required: true,
    unique: true
  },
  caseNumber: {
    type: String,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['money-laundering', 'corruption', 'fraud', 'tax-evasion', 'embezzlement', 'bribery', 'sanctions-violation'],
    required: true
  },
  status: {
    type: String,
    enum: ['investigating', 'pending-trial', 'in-trial', 'closed', 'appealed', 'under-review'],
    default: 'investigating'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  totalAmount: {
    type: Number,
    default: 0
  },
  currency: {
    type: String,
    default: 'USD'
  },
  suspiciousActivityReport: {
    sarId: String,
    filedDate: Date,
    amount: Number,
    currency: String,
    reason: String
  },
  involvedParties: [{
    type: {
      type: String,
      enum: ['individual', 'company', 'bank', 'organization'],
      required: true
    },
    identifier: {
      type: String,
      required: true
    },
    details: {
      name: String,
      address: String,
      country: String,
      kycStatus: String,
      riskLevel: {
        type: String,
        enum: ['low', 'medium', 'high']
      }
    },
    role: {
      type: String,
      enum: ['suspect', 'victim', 'witness', 'informant']
    }
  }],
  financialFlow: {
    entryPoints: [String],
    exitPoints: [String],
    conversionPoints: [String],
    layering: [{
      step: Number,
      method: String,
      amount: Number,
      currency: String,
      timestamp: Date
    }],
    integration: [{
      method: String,
      amount: Number,
      timestamp: Date
    }]
  },
  blockchainWallets: [{
    address: String,
    currency: String,
    balance: Number,
    firstSeen: Date,
    lastSeen: Date,
    riskScore: Number,
    tags: [String]
  }],
  bankAccounts: [{
    accountNumber: String,
    bankName: String,
    country: String,
    balance: Number,
    currency: String,
    status: String,
    openDate: Date
  }],
  crossBorderTransfers: [{
    from: String,
    to: String,
    amount: Number,
    currency: String,
    purpose: String,
    timestamp: Date,
    complianceStatus: String
  }],
  transactions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FinancialTransaction'
  }],
  assetFreezes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AssetFreeze'
  }],
  lawEnforcement: {
    assignedUnit: String,
    investigatingOfficer: String,
    coordination: [{
      agency: String,
      contact: String,
      lastUpdate: Date,
      status: String
    }]
  },
  chainHash: String,
  assignedOfficer: String,
  jurisdiction: String
}, { timestamps: true });

const FinancialTransaction = mongoose.model('FinancialTransaction', FinancialTransactionSchema);
const AssetFreeze = mongoose.model('AssetFreeze', AssetFreezeSchema);
const FinancialCrimesCase = mongoose.model('FinancialCrimesCase', FinancialCrimesCaseSchema);

module.exports = {
  FinancialTransaction,
  AssetFreeze,
  FinancialCrimesCase
};