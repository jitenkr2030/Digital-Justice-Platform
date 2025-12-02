const mongoose = require('mongoose');

const NotarizationSchema = new mongoose.Schema({
  notarizationId: {
    type: String,
    required: true,
    unique: true
  },
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    required: true
  },
  notarizationType: {
    type: String,
    enum: ['document', 'timestamp', 'existence', 'signature', 'content', 'ownership', 'integrity'],
    required: true
  },
  content: {
    hash: {
      type: String,
      required: true,
      unique: true
    },
    algorithm: {
      type: String,
      required: true,
      enum: ['SHA-256', 'SHA-512', 'SHA-3', 'BLAKE2', 'MD5']
    },
    metadata: {
      size: Number,
      type: String,
      name: String,
      description: String
    }
  },
  blockchain: {
    networks: [{
      network: {
        type: String,
        enum: ['ethereum', 'bitcoin', 'polygon', 'hyperledger', 'stellar', 'waves', 'custom'],
        required: true
      },
      networkId: String,
      transaction: {
        hash: String,
        blockNumber: Number,
        blockHash: String,
        timestamp: Date,
        confirmations: Number,
        status: {
          type: String,
          enum: ['pending', 'confirmed', 'failed']
        }
      },
      cost: {
        gasUsed: Number,
        gasPrice: Number,
        fee: Number,
        currency: String
      },
      anchor: {
        data: String,
        timestamp: Date,
        merkleProof: String
      }
    }],
    multiChain: {
      enabled: Boolean,
      networks: [String],
      synchronization: {
        status: String,
        lastSync: Date,
        consistency: Boolean
      }
    }
  },
  notary: {
    type: {
      type: String,
      enum: ['individual', 'organization', 'system', 'automated'],
      required: true
    },
    identity: {
      name: String,
      identifier: String,
      credentials: String,
      verification: String
    },
    authority: {
      jurisdiction: String,
      license: String,
      expiry: Date,
      issuingAuthority: String
    },
    verification: {
      method: String,
      status: String,
      timestamp: Date
    }
  },
  proof: {
    existence: {
      hash: String,
      timestamp: Date,
      network: String
    },
    integrity: {
      hash: String,
      algorithm: String,
      verification: Boolean
    },
    ownership: {
      owner: String,
      signature: String,
      verification: Boolean
    },
    witness: {
      witnesses: [String],
      signatures: [String],
      verification: Boolean
    }
  },
  validation: {
    status: {
      type: String,
      enum: ['valid', 'invalid', 'pending', 'expired'],
      default: 'pending'
    },
    verified: {
      type: Boolean,
      default: false
    },
    verification: {
      method: String,
      timestamp: Date,
      verifier: String,
      result: String,
      details: String
    },
    compliance: {
      regulations: [String],
      standards: [String],
      requirements: [String]
    }
  },
  timestamp: {
    original: Date,
    blockchain: Date,
    notary: Date,
    system: Date,
    accuracy: String,
    timezone: String
  },
  crossChain: {
    bridges: [{
      from: String,
      to: String,
      bridge: String,
      transaction: String,
      status: String
    }],
    verification: {
      method: String,
      networks: [String],
      consistency: Boolean
    }
  },
  legal: {
    binding: {
      type: Boolean,
      default: false
    },
    evidence: {
      admissible: Boolean,
      weight: {
        type: String,
        enum: ['minimal', 'circumstantial', 'substantial', 'conclusive']
      }
    },
    jurisdiction: [String],
    laws: [String]
  },
  lifecycle: {
    created: {
      timestamp: Date,
      user: String,
      system: String
    },
    modifications: [{
      field: String,
      oldValue: String,
      newValue: String,
      timestamp: Date,
      user: String,
      reason: String
    }],
    validations: [{
      validator: String,
      timestamp: Date,
      result: String,
      method: String
    }]
  },
  chainHash: String,
  createdBy: String,
  authorizedBy: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: Date,
  revokedAt: Date,
  revokedBy: String,
  revocationReason: String
}, { timestamps: true });

const CrossChainVerificationSchema = new mongoose.Schema({
  verificationId: {
    type: String,
    required: true,
    unique: true
  },
  notarizationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Notarization',
    required: true
  },
  verificationType: {
    type: String,
    enum: ['single-chain', 'multi-chain', 'cross-chain', 'bridge'],
    required: true
  },
  networks: [{
    network: {
      type: String,
      enum: ['ethereum', 'bitcoin', 'polygon', 'hyperledger', 'stellar', 'waves', 'custom'],
      required: true
    },
    networkId: String,
    transactionHash: String,
    blockNumber: Number,
    timestamp: Date,
    status: String,
    verification: {
      complete: Boolean,
      hash: String,
      timestamp: Date
    }
  }],
  results: {
    consistency: {
      status: {
        type: String,
        enum: ['consistent', 'inconsistent', 'partial', 'unknown'],
        required: true
      },
      discrepancies: [{
        network: String,
        field: String,
        expected: String,
        actual: String
      }],
      explanation: String
    },
    synchronization: {
      status: String,
      delay: Number,
      lastSync: Date
    },
    validation: {
      individual: [{
        network: String,
        valid: Boolean,
        issues: [String]
      }],
      collective: {
        valid: Boolean,
        consensus: String,
        confidence: Number
      }
    }
  },
  bridge: {
    enabled: Boolean,
    bridges: [{
      from: String,
      to: String,
      mechanism: String,
      transaction: String,
      status: String,
      verification: {
        timestamp: Date,
        hash: String,
        confirmations: Number
      }
    }]
  },
  forensic: {
    analysis: {
      method: String,
      timestamp: Date,
      results: String
    },
    anomalies: [{
      network: String,
      type: String,
      description: String,
      severity: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical']
      }
    }],
    timeline: [{
      event: String,
      network: String,
      timestamp: Date,
      significance: String
    }]
  },
  confidence: {
    score: {
      type: Number,
      min: 0,
      max: 100
    },
    factors: [{
      factor: String,
      weight: Number,
      value: Number
    }],
    risks: [{
      risk: String,
      severity: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical']
      },
      description: String
    }]
  },
  chainHash: String,
  verifier: String,
  method: String,
  timestamp: Date,
  duration: Number,
  status: {
    type: String,
    enum: ['completed', 'failed', 'timeout', 'partial'],
    required: true
  },
  notes: String
}, { timestamps: true });

const ComplianceReportSchema = new mongoose.Schema({
  reportId: {
    type: String,
    required: true,
    unique: true
  },
  reportType: {
    type: String,
    enum: ['audit', 'regulatory', 'compliance', 'security', 'forensic', 'quality'],
    required: true
  },
  scope: {
    notarizations: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Notarization'
    }],
    timeRange: {
      start: Date,
      end: Date
    },
    networks: [String],
    criteria: [String]
  },
  findings: {
    compliance: {
      status: {
        type: String,
        enum: ['compliant', 'non-compliant', 'partially-compliant'],
        required: true
      },
      violations: [{
        regulation: String,
        description: String,
        severity: {
          type: String,
          enum: ['minor', 'moderate', 'serious', 'critical']
        },
        impact: String,
        remediation: String
      }],
      recommendations: [String]
    },
    security: {
      status: String,
      vulnerabilities: [{
        type: String,
        severity: {
          type: String,
          enum: ['low', 'medium', 'high', 'critical']
        },
        description: String,
        affected: [String],
        remediation: String
      }],
      strengths: [String]
    },
    operational: {
      status: String,
      issues: [{
        area: String,
        description: String,
        frequency: String,
        impact: String
      }],
      improvements: [String]
    },
    blockchain: {
      networkHealth: [{
        network: String,
        status: String,
        performance: String,
        issues: [String]
      }],
      integrity: {
        status: String,
        verification: String,
        anomalies: [String]
      },
      costs: {
        total: Number,
        breakdown: [{
          network: String,
          cost: Number,
          period: String
        }]
      }
    }
  },
  metrics: {
    volume: {
      notarizations: Number,
      verifications: Number,
      networks: Number
    },
    performance: {
      averageTime: Number,
      successRate: Number,
      errorRate: Number
    },
    quality: {
      accuracy: Number,
      reliability: Number,
      consistency: Number
    },
    compliance: {
      adherence: Number,
      violations: Number,
      remediation: Number
    }
  },
  recommendations: {
    immediate: [{
      priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'urgent']
      },
      action: String,
      timeline: String,
      responsible: String
    }],
    shortTerm: [{
      priority: {
        type: String,
        enum: ['low', 'medium', 'high']
      },
      action: String,
      timeline: String,
      responsible: String
    }],
    longTerm: [{
      priority: {
        type: String,
        enum: ['low', 'medium', 'high']
      },
      action: String,
      timeline: String,
      responsible: String
    }]
  },
  evidence: {
    data: [{
      type: String,
      source: String,
      description: String,
      integrity: Boolean
    }],
    screenshots: [{
      description: String,
      path: String,
      timestamp: Date
    }],
    logs: [{
      source: String,
      timeframe: String,
      summary: String
    }],
    attestations: [{
      witness: String,
      role: String,
      statement: String,
      timestamp: Date
    }]
  },
  chainHash: String,
  auditor: String,
  reviewedBy: String,
  approvedBy: String,
  generatedAt: Date,
  period: String,
  classification: {
    type: String,
    enum: ['public', 'confidential', 'restricted', 'classified'],
    default: 'confidential'
  }
}, { timestamps: true });

module.exports = {
  Notarization: mongoose.model('Notarization', NotarizationSchema),
  CrossChainVerification: mongoose.model('CrossChainVerification', CrossChainVerificationSchema),
  ComplianceReport: mongoose.model('ComplianceReport', ComplianceReportSchema)
};