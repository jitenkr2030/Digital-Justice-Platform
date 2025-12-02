const mongoose = require('mongoose');

const ElectronicSealSchema = new mongoose.Schema({
  sealId: {
    type: String,
    required: true,
    unique: true
  },
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    required: true
  },
  sealType: {
    type: String,
    enum: ['official', 'corporate', 'judicial', 'regulatory', 'notarial', 'diplomatic', 'custom'],
    required: true
  },
  authority: {
    type: {
      type: String,
      enum: ['government', 'organization', 'court', 'notary', 'corporate', 'individual'],
      required: true
    },
    entity: {
      name: String,
      identifier: String,
      jurisdiction: String,
      credentials: String
    },
    authenticator: {
      name: String,
      title: String,
      certification: String,
      authority: String
    }
  },
  sealData: {
    visual: {
      design: String,
      color: String,
      size: {
        width: Number,
        height: Number
      },
      position: {
        x: Number,
        y: Number,
        page: Number
      }
    },
    metadata: {
      sealVersion: String,
      standard: String,
      algorithm: String,
      timestamp: Date,
      location: {
        coordinates: {
          latitude: Number,
          longitude: Number
        },
        address: String,
        timezone: String
      }
    },
    fingerprint: {
      hash: {
        type: String,
        required: true,
        unique: true
      },
      algorithm: String,
      algorithmVersion: String,
      salt: String,
      iterations: Number
    }
  },
  cryptographic: {
    algorithm: {
      type: String,
      enum: ['RSA', 'ECDSA', 'DSA', 'AES', '3DES'],
      required: true
    },
    keySize: Number,
    signature: {
      value: {
        type: String,
        required: true
      },
      timestamp: Date,
      nonce: String
    },
    encryption: {
      algorithm: String,
      key: String,
      iv: String
    }
  },
  integrity: {
    checksum: {
      algorithm: String,
      value: String
    },
    hashChain: [{
      index: Number,
      hash: String,
      timestamp: Date
    }],
    merkleRoot: String,
    blockchain: {
      network: String,
      transactionHash: String,
      blockNumber: Number,
      confirmations: Number
    }
  },
  validation: {
    status: {
      type: String,
      enum: ['valid', 'invalid', 'expired', 'revoked', 'pending'],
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
    tamper: {
      detected: Boolean,
      timestamp: Date,
      changes: [{
        field: String,
        original: String,
        modified: String,
        timestamp: Date
      }]
    }
  },
  authenticity: {
    originator: {
      identity: String,
      credentials: String,
      verification: String
    },
    provenance: {
      chain: [String],
      witnesses: [String],
      notary: String
    },
    trust: {
      level: {
        type: String,
        enum: ['high', 'medium', 'low'],
        required: true
      },
      trustAnchor: String,
      validationPolicy: String
    }
  },
  lifecycle: {
    creation: {
      timestamp: Date,
      user: String,
      system: String,
      location: String
    },
    modifications: [{
      field: String,
      oldValue: String,
      newValue: String,
      timestamp: Date,
      user: String,
      reason: String
    }],
    validation: [{
      validator: String,
      timestamp: Date,
      result: String,
      method: String
    }],
    access: [{
      user: String,
      action: String,
      timestamp: Date,
      ipAddress: String
    }]
  },
  compliance: {
    regulations: [String],
    standards: [String],
    requirements: [String],
    audit: {
      trail: [String],
      reports: [{
        auditor: String,
        date: Date,
        findings: [String],
        status: String
      }]
    }
  },
  chainHash: String,
  appliedBy: String,
  authority: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: Date,
  revokedAt: Date,
  revokedBy: String,
  revocationReason: String
}, { timestamps: true });

const SealVerificationSchema = new mongoose.Schema({
  verificationId: {
    type: String,
    required: true,
    unique: true
  },
  sealId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ElectronicSeal',
    required: true
  },
  verificationType: {
    type: String,
    enum: ['automatic', 'manual', 'hybrid', 'batch'],
    required: true
  },
  scope: {
    cryptographic: Boolean,
    authenticity: Boolean,
    integrity: Boolean,
    authority: Boolean,
    compliance: Boolean
  },
  results: {
    cryptographic: {
      valid: Boolean,
      algorithm: String,
      signature: {
        valid: Boolean,
        algorithm: String,
        keySize: Number
      },
      encryption: {
        valid: Boolean,
        algorithm: String
      },
      timestamp: {
        valid: Boolean,
        source: String,
        accuracy: String
      },
      details: String
    },
    authenticity: {
      valid: Boolean,
      authority: {
        verified: Boolean,
        credentials: String,
        jurisdiction: String
      },
      originator: {
        identity: String,
        verification: String
      },
      chain: {
        complete: Boolean,
        valid: Boolean,
        anchors: [String]
      },
      details: String
    },
    integrity: {
      valid: Boolean,
      hash: {
        algorithm: String,
        value: String,
        matches: Boolean
      },
      checksum: {
        algorithm: String,
        value: String,
        matches: Boolean
      },
      tamper: {
        detected: Boolean,
        changes: [{
          field: String,
          type: String,
          timestamp: Date
        }]
      },
      details: String
    },
    authority: {
      valid: Boolean,
      jurisdiction: {
        recognized: Boolean,
        authority: String
      },
      authenticator: {
        certified: Boolean,
        credentials: String
      },
      compliance: {
        regulations: [String],
        standards: [String]
      },
      details: String
    }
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
  compliance: {
    regulations: [String],
    standards: [String],
    requirements: [String],
    compliant: Boolean,
    deviations: [String],
    recommendations: [String]
  },
  blockchain: {
    verified: Boolean,
    network: String,
    transactionHash: String,
    confirmations: Number,
    blockNumber: Number,
    anchor: {
      timestamp: Date,
      hash: String,
      merkleRoot: String
    }
  },
  chainHash: String,
  verifier: String,
  method: String,
  timestamp: Date,
  duration: Number,
  status: {
    type: String,
    enum: ['passed', 'failed', 'warning', 'error', 'pending'],
    required: true
  },
  notes: String
}, { timestamps: true });

const SealTemplateSchema = new mongoose.Schema({
  templateId: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['official', 'corporate', 'judicial', 'regulatory', 'notarial', 'diplomatic', 'custom'],
    required: true
  },
  design: {
    visual: {
      elements: [String],
      colors: [String],
      fonts: [String],
      layout: String
    },
    specifications: {
      size: {
        width: Number,
        height: Number,
        unit: String
      },
      resolution: {
        dpi: Number,
        format: String
      },
      position: {
        defaultX: Number,
        defaultY: Number,
        defaultPage: Number
      }
    }
  },
  authority: {
    entity: {
      name: String,
      identifier: String,
      jurisdiction: String,
      logo: String
    },
    authenticator: {
      title: String,
      credentials: [String],
      requirements: [String]
    },
    standards: [String],
    compliance: [String]
  },
  cryptographic: {
    algorithm: {
      type: String,
      enum: ['RSA', 'ECDSA', 'DSA', 'AES', '3DES'],
      required: true
    },
    keySize: Number,
    hashAlgorithm: String,
    signatureAlgorithm: String,
    encryptionAlgorithm: String,
    requirements: [String]
  },
  validation: {
    rules: [String],
    policies: [String],
    authorities: [String],
    trustAnchors: [String]
  },
  usage: {
    permissions: [String],
    restrictions: [String],
    authorizedUsers: [String],
    authorizedEntities: [String],
    maxUsage: Number,
    usageCount: {
      type: Number,
      default: 0
    }
  },
  lifecycle: {
    version: String,
    status: {
      type: String,
      enum: ['active', 'inactive', 'deprecated', 'retired'],
      default: 'active'
    },
    validFrom: Date,
    validTo: Date,
    replacement: String
  },
  chainHash: String,
  createdBy: String,
  approvedBy: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastUsed: Date,
  lastValidated: Date
}, { timestamps: true });

module.exports = {
  ElectronicSeal: mongoose.model('ElectronicSeal', ElectronicSealSchema),
  SealVerification: mongoose.model('SealVerification', SealVerificationSchema),
  SealTemplate: mongoose.model('SealTemplate', SealTemplateSchema)
};