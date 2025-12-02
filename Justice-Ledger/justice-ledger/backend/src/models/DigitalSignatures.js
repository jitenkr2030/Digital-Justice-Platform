const mongoose = require('mongoose');

const DigitalSignatureSchema = new mongoose.Schema({
  signatureId: {
    type: String,
    required: true,
    unique: true
  },
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    required: true
  },
  signatureType: {
    type: String,
    enum: ['simple', 'advanced', 'qualified'],
    required: true
  },
  algorithm: {
    type: {
      type: String,
      enum: ['RSA', 'ECDSA', 'DSA', 'EdDSA'],
      required: true
    },
    keyLength: Number,
    hashAlgorithm: String,
    parameters: mongoose.Schema.Types.Mixed
  },
  signer: {
    identity: {
      name: String,
      email: String,
      organization: String,
      title: String
    },
    certificate: {
      issuer: String,
      subject: String,
      serialNumber: String,
      validFrom: Date,
      validTo: Date,
      keyUsage: [String]
    },
    authentication: {
      method: {
        type: String,
        enum: ['password', 'pin', 'biometric', 'smartcard', 'hardware-token', 'mobile-app'],
        required: true
      },
      additionalFactors: [String],
      verification: {
        type: String,
        enum: ['verified', 'pending', 'failed'],
        default: 'pending'
      }
    }
  },
  signatureData: {
    hash: {
      type: String,
      required: true,
      unique: true
    },
    value: {
      type: String,
      required: true
    },
    timestamp: Date,
    location: {
      coordinates: {
        latitude: Number,
        longitude: Number
      },
      address: String,
      timezone: String
    },
    device: {
      deviceId: String,
      ipAddress: String,
      userAgent: String,
      platform: String
    }
  },
  validity: {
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
      details: String
    },
    trustAnchor: String,
    trustPath: [String]
  },
  legalEffect: {
    binding: {
      type: Boolean,
      default: false
    },
    nonRepudiation: {
      type: Boolean,
      default: false
    },
    integrity: {
      type: Boolean,
      default: false
    },
    authenticity: {
      type: Boolean,
      default: false
    }
  },
  workflow: {
    stage: {
      type: String,
      enum: ['created', 'pending-verification', 'verified', 'rejected', 'expired'],
      default: 'created'
    },
    approvals: [{
      approver: String,
      role: String,
      decision: {
        type: String,
        enum: ['approved', 'rejected', 'pending']
      },
      timestamp: Date,
      comments: String
    }]
  },
  audit: {
    creation: {
      timestamp: Date,
      user: String,
      ipAddress: String
    },
    modifications: [{
      field: String,
      oldValue: String,
      newValue: String,
      timestamp: Date,
      user: String
    }],
    access: [{
      user: String,
      action: String,
      timestamp: Date,
      ipAddress: String
    }]
  },
  chainHash: String,
  createdBy: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: Date,
  revokedAt: Date,
  revokedBy: String,
  revocationReason: String
}, { timestamps: true });

const SignatureCertificateSchema = new mongoose.Schema({
  certificateId: {
    type: String,
    required: true,
    unique: true
  },
  certificateType: {
    type: String,
    enum: ['root-ca', 'intermediate-ca', 'signing-ca', 'end-entity'],
    required: true
  },
  certificate: {
    version: Number,
    serialNumber: {
      type: String,
      required: true,
      unique: true
    },
    signatureAlgorithm: {
      type: String,
      required: true
    },
    issuer: {
      name: String,
      country: String,
      organization: String,
      organizationalUnit: String,
      commonName: String
    },
    subject: {
      name: String,
      country: String,
      organization: String,
      organizationalUnit: String,
      commonName: String,
      emailAddress: String
    },
    validity: {
      notBefore: {
        type: Date,
        required: true
      },
      notAfter: {
        type: Date,
        required: true
      }
    },
    publicKey: {
      algorithm: String,
      keySize: Number,
      exponent: Number,
      modulus: String,
      curve: String
    },
    extensions: {
      keyUsage: [String],
      extendedKeyUsage: [String],
      basicConstraints: {
        ca: Boolean,
        pathLength: Number
      },
      subjectKeyIdentifier: String,
      authorityKeyIdentifier: String,
      crlDistributionPoints: [String],
      authorityInfoAccess: [String]
    }
  },
  status: {
    type: String,
    enum: ['valid', 'expired', 'revoked', 'suspended'],
    default: 'valid'
  },
  trust: {
    level: {
      type: String,
      enum: ['root', 'trusted', 'qualified', 'basic'],
      required: true
    },
    anchors: [String],
    policies: [String],
    requirements: [String]
  },
  revocation: {
    revocationDate: Date,
    revocationReason: String,
    revocationAuthority: String,
    revocationMethod: String,
    nextUpdate: Date,
    lastUpdate: Date
  },
  chain: {
    parent: String,
    children: [String],
    path: [String],
    validation: {
      status: {
        type: String,
        enum: ['valid', 'invalid', 'unknown']
      },
      errors: [String],
      warnings: [String]
    }
  },
  usage: {
    signatures: [{
      signatureId: String,
      timestamp: Date,
      document: String
    }],
    issued: [{
      subject: String,
      certificateId: String,
      timestamp: Date,
      usage: [String]
    }]
  },
  compliance: {
    regulations: [String],
    standards: [String],
    audit: [{
      auditor: String,
      date: Date,
      status: String,
      findings: [String]
    }]
  },
  chainHash: String,
  issuedBy: String,
  issuedAt: Date,
  validFrom: Date,
  validTo: Date
}, { timestamps: true });

const SignatureValidationSchema = new mongoose.Schema({
  validationId: {
    type: String,
    required: true,
    unique: true
  },
  signatureId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DigitalSignature',
    required: true
  },
  validationType: {
    type: String,
    enum: ['automatic', 'manual', 'hybrid'],
    required: true
  },
  scope: {
    signature: Boolean,
    certificate: Boolean,
    chain: Boolean,
    timestamp: Boolean,
    document: Boolean
  },
  results: {
    signature: {
      valid: Boolean,
      algorithm: String,
      hash: String,
      value: String,
      timestamp: Date,
      details: String
    },
    certificate: {
      valid: Boolean,
      chain: {
        status: String,
        path: [String],
        errors: [String]
      },
      revocation: {
        checked: Boolean,
        status: String,
        date: Date
      },
      usage: {
        allowed: Boolean,
        keyUsage: [String],
        extendedUsage: [String]
      }
    },
    document: {
      unchanged: Boolean,
      hash: String,
      modifications: [{
        field: String,
        timestamp: Date,
        type: String
      }]
    },
    timestamp: {
      valid: Boolean,
      source: String,
      timestamp: Date,
      accuracy: String
    }
  },
  trust: {
    trustLevel: {
      type: String,
      enum: ['high', 'medium', 'low', 'none'],
      required: true
    },
    trustAnchor: String,
    trustChain: [String],
    validationPolicies: [String]
  },
  compliance: {
    regulations: [String],
    standards: [String],
    requirements: [String],
    compliant: Boolean,
    deviations: [String]
  },
  risks: {
    identified: [{
      risk: String,
      severity: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical']
      },
      description: String,
      recommendation: String
    }],
    score: {
      type: Number,
      min: 0,
      max: 100
    }
  },
  chainHash: String,
  validator: String,
  method: String,
  timestamp: Date,
  status: {
    type: String,
    enum: ['passed', 'failed', 'warning', 'error'],
    required: true
  }
}, { timestamps: true });

module.exports = {
  DigitalSignature: mongoose.model('DigitalSignature', DigitalSignatureSchema),
  SignatureCertificate: mongoose.model('SignatureCertificate', SignatureCertificateSchema),
  SignatureValidation: mongoose.model('SignatureValidation', SignatureValidationSchema)
};