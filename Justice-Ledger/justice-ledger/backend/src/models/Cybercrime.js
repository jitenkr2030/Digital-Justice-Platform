const mongoose = require('mongoose');

const DigitalEvidenceSchema = new mongoose.Schema({
  fileId: {
    type: String,
    required: true,
    unique: true
  },
  fileName: {
    type: String,
    required: true
  },
  fileHash: {
    type: String,
    required: true,
    unique: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  fileType: {
    type: String,
    enum: ['image', 'video', 'audio', 'document', 'system', 'network', 'malware'],
    required: true
  },
  metadata: {
    deviceInfo: {
      serialNumber: String,
      model: String,
      osVersion: String,
      ipAddress: String,
      macAddress: String
    },
    timestamp: {
      original: Date,
      modified: Date
    },
    location: {
      latitude: Number,
      longitude: Number,
      address: String
    }
  },
  chainHash: String,
  isVerified: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

const ForensicAnalysisSchema = new mongoose.Schema({
  analysisId: {
    type: String,
    required: true,
    unique: true
  },
  caseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Case',
    required: true
  },
  evidenceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DigitalEvidence',
    required: true
  },
  analysisType: {
    type: String,
    enum: ['memory', 'disk', 'network', 'mobile', 'malware', 'crypto', 'timestamp'],
    required: true
  },
  findings: {
    suspiciousActivity: [{
      timestamp: Date,
      activity: String,
      severity: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical']
      }
    }],
    deletedFiles: [{
      name: String,
      path: String,
      deletedTimestamp: Date
    }],
    networkConnections: [{
      source: String,
      destination: String,
      port: Number,
      protocol: String,
      timestamp: Date
    }],
    userAccounts: [{
      username: String,
      lastLogin: Date,
      privileges: [String]
    }],
    malware: [{
      name: String,
      type: String,
      signature: String,
      behavior: [String]
    }]
  },
  cryptoInvestigation: {
    walletsFound: [{
      address: String,
      type: String,
      balance: Number,
      currency: String
    }],
    transactions: [{
      hash: String,
      from: String,
      to: String,
      amount: Number,
      currency: String,
      timestamp: Date
    }],
    exchangeCalls: [{
      exchange: String,
      api: String,
      timestamp: Date
    }]
  },
  confidence: {
    type: Number,
    min: 0,
    max: 100
  },
  analyst: {
    type: String,
    required: true
  },
  chainHash: String,
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed', 'reviewed'],
    default: 'pending'
  }
}, { timestamps: true });

const CybercrimeCaseSchema = new mongoose.Schema({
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
    enum: ['fraud', 'theft', 'extortion', 'child-exploitation', 'drugs', 'terrorist', 'other'],
    required: true
  },
  status: {
    type: String,
    enum: ['investigating', 'pending-trial', 'in-trial', 'closed', 'appealed'],
    default: 'investigating'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  blockchainCurrency: {
    type: String,
    enum: ['bitcoin', 'ethereum', 'monero', 'litecoin', 'other'],
    default: 'bitcoin'
  },
  amount: {
    type: Number,
    default: 0
  },
  currency: {
    type: String,
    default: 'USD'
  },
  suspects: [{
    address: String,
    walletType: String,
    balance: Number,
    transactionCount: Number,
    riskScore: Number
  }],
  victims: [{
    address: String,
    amountLost: Number,
    currency: String
  }],
  evidence: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DigitalEvidence'
  }],
  analysis: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ForensicAnalysis'
  }],
  blockchainHashes: [String],
  chainHash: String,
  assignedOfficer: String,
  jurisdiction: String
}, { timestamps: true });

const DigitalEvidence = mongoose.model('DigitalEvidence', DigitalEvidenceSchema);
const ForensicAnalysis = mongoose.model('ForensicAnalysis', ForensicAnalysisSchema);
const CybercrimeCase = mongoose.model('CybercrimeCase', CybercrimeCaseSchema);

module.exports = {
  DigitalEvidence,
  ForensicAnalysis,
  CybercrimeCase
};