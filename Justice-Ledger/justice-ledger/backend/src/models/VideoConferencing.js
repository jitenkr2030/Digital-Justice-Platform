const mongoose = require('mongoose');

const VideoSessionSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
    unique: true
  },
  caseId: String,
  caseNumber: String,
  sessionType: {
    type: String,
    enum: ['court-hearing', 'deposition', 'mediation', 'arbitration', 'meeting', 'witness-interview', 'expert-consultation', 'conference', 'training'],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: String,
  securityLevel: {
    type: String,
    enum: ['public', 'confidential', 'classified', 'top-secret'],
    default: 'confidential'
  },
  scheduled: {
    startTime: {
      type: Date,
      required: true
    },
    endTime: Date,
    duration: Number, // in minutes
    timezone: String,
    recurrence: {
      type: String,
      enum: ['none', 'daily', 'weekly', 'monthly', 'custom']
    },
    pattern: String
  },
  participants: [{
    participantId: String,
    role: {
      type: String,
      enum: ['judge', 'lawyer', 'defendant', 'plaintiff', 'witness', 'expert', 'jury', 'observer', 'technician', 'interpreter'],
      required: true
    },
    user: {
      userId: String,
      name: String,
      email: String,
      organization: String
    },
    permissions: {
      video: {
        type: Boolean,
        default: true
      },
      audio: {
        type: Boolean,
        default: true
      },
      screenShare: {
        type: Boolean,
        default: false
      },
      chat: {
        type: Boolean,
        default: true
      },
      recording: {
        type: Boolean,
        default: false
      },
      breakout: {
        type: Boolean,
        default: false
      }
    },
    authentication: {
      method: {
        type: String,
        enum: ['password', 'pin', 'biometric', 'certificate', 'sso'],
        required: true
      },
      verified: {
        type: Boolean,
        default: false
      },
      identityDocument: String
    },
    status: {
      type: String,
      enum: ['invited', 'registered', 'connected', 'active', 'disconnected', 'rejected'],
      default: 'invited'
    },
    joinTime: Date,
    leaveTime: Date
  }],
  technical: {
    platform: {
      type: String,
      enum: ['zoom', 'teams', 'webex', 'custom'],
      required: true
    },
    settings: {
      maxParticipants: Number,
      autoRecording: Boolean,
      waitingRoom: Boolean,
      encryption: {
        type: String,
        enum: ['none', 'standard', 'enhanced', 'end-to-end']
      },
      backup: Boolean,
      bandwidth: String
    },
    infrastructure: {
      server: String,
      region: String,
      bandwidth: Number,
      latency: Number,
      quality: {
        type: String,
        enum: ['low', 'medium', 'high', 'hd']
      }
    }
  },
  recording: {
    enabled: {
      type: Boolean,
      default: false
    },
    automatic: {
      type: Boolean,
      default: false
    },
    consent: {
      required: {
        type: Boolean,
        default: true
      },
      obtained: [String],
      timestamp: Date
    },
    format: {
      type: String,
      enum: ['mp4', 'avi', 'mov', 'mkv'],
      default: 'mp4'
    },
    storage: {
      location: String,
      retention: Number, // in days
      encryption: Boolean,
      access: [String]
    },
    files: [{
      fileId: String,
      filename: String,
      size: Number,
      duration: Number,
      timestamp: Date,
      location: String
    }]
  },
  transcription: {
    enabled: {
      type: Boolean,
      default: false
    },
    realTime: {
      type: Boolean,
      default: false
    },
    accuracy: Number,
    language: [String],
    speakerIdentification: Boolean,
    confidence: Number,
    files: [{
      fileId: String,
      filename: String,
      language: String,
      timestamp: Date,
      accuracy: Number
    }]
  },
  access: {
    controls: {
      waitingRoom: {
        enabled: {
          type: Boolean,
          default: true
        },
        moderator: String
      },
      muteOnEntry: {
        type: Boolean,
        default: false
      },
      requireAuthentication: {
        type: Boolean,
        default: true
      },
      password: String,
      pin: String
    },
    restrictions: {
      deviceTypes: [String],
      networkTypes: [String],
      geographic: [String],
      timeWindow: {
        start: Date,
        end: Date
      }
    }
  },
  moderation: {
    enabled: {
      type: Boolean,
      default: true
    },
    moderator: String,
    assistants: [String],
    controls: {
      muteAll: Boolean,
      lockMeeting: Boolean,
      endMeeting: Boolean,
      removeParticipant: Boolean,
      screenShareControl: Boolean
    }
  },
  integration: {
    calendar: {
      system: String,
      eventId: String,
      attendees: [String]
    },
    caseManagement: {
      system: String,
      caseId: String,
      automaticUpdate: Boolean
    },
    recordingSystem: {
      system: String,
      automaticUpload: Boolean,
      quality: String
    }
  },
  chainHash: String,
  createdBy: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['scheduled', 'ready', 'in-progress', 'completed', 'cancelled', 'failed'],
    default: 'scheduled'
  },
  actualStart: Date,
  actualEnd: Date,
  actualDuration: Number
}, { timestamps: true });

const CourtroomSessionSchema = new mongoose.Schema({
  courtroomId: {
    type: String,
    required: true,
    unique: true
  },
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'VideoSession',
    required: true
  },
  court: {
    name: String,
    jurisdiction: String,
    room: String,
    address: String
  },
  case: {
    caseNumber: String,
    title: String,
    type: String,
    jurisdiction: String
  },
  legal: {
    judge: {
      name: String,
      title: String,
      identification: String
    },
    courtReporter: {
      name: String,
      certification: String
    },
    clerk: {
      name: String,
      role: String
    },
    bailiff: {
      name: String,
      role: String
    }
  },
  proceedings: {
    type: {
      type: String,
      enum: ['hearing', 'trial', 'deposition', 'settlement-conference', 'motion', 'arraignment', 'sentencing', 'appeal', 'other'],
      required: true
    },
    status: {
      type: String,
      enum: ['scheduled', 'in-session', 'recess', 'adjourned', 'completed', 'cancelled'],
      default: 'scheduled'
    },
    agenda: [String],
    orders: [String],
    rulings: [String]
  },
  protocol: {
    formality: {
      type: String,
      enum: ['informal', 'formal', 'highly-formal'],
      required: true
    },
    recording: {
      official: Boolean,
      required: Boolean,
      transcriber: String
    },
    evidence: {
      presentation: String,
      viewing: String,
      handling: String
    },
    security: {
      verification: String,
      identification: String,
      monitoring: String
    }
  },
  participants: {
    legal: {
      plaintiff: [{
        name: String,
        counsel: String,
        role: String
      }],
      defendant: [{
        name: String,
        counsel: String,
        role: String
      }],
      thirdParty: [{
        name: String,
        role: String,
        counsel: String
      }]
    },
    officials: [{
      name: String,
      role: String,
      permissions: [String]
    }],
    observers: [{
      type: String,
      count: Number,
      restrictions: [String]
    }],
    media: [{
      type: String,
      outlets: [String],
      restrictions: [String]
    }]
  },
  exhibits: [{
    exhibitNumber: String,
    description: String,
    type: String,
    identifier: String,
    admitted: Boolean,
    timestamp: Date,
    restrictions: [String]
  }],
  chainHash: String,
  presidingJudge: String,
  clerk: String,
  startTime: Date,
  endTime: Date,
  status: {
    type: String,
    enum: ['scheduled', 'call-to-order', 'in-session', 'recess', 'adjourned', 'completed'],
    default: 'scheduled'
  }
}, { timestamps: true });

const RecordingSchema = new mongoose.Schema({
  recordingId: {
    type: String,
    required: true,
    unique: true
  },
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'VideoSession',
    required: true
  },
  type: {
    type: String,
    enum: ['audio', 'video', 'screen', 'transcript'],
    required: true
  },
  format: {
    container: String,
    codec: String,
    bitrate: Number,
    resolution: String,
    frameRate: Number
  },
  quality: {
    resolution: String,
    bitrate: Number,
    frameRate: Number,
    audioQuality: String
  },
  metadata: {
    duration: Number, // in seconds
    size: Number, // in bytes
    startTime: Date,
    endTime: Date,
    participants: [String],
    events: [{
      timestamp: Date,
      event: String,
      description: String
    }]
  },
  processing: {
    transcription: {
      enabled: Boolean,
      language: String,
      accuracy: Number,
      speakerId: Boolean,
      completed: Boolean,
      date: Date
    },
    analysis: {
      enabled: Boolean,
      sentiment: String,
      keywords: [String],
      topics: [String],
      completed: Boolean,
      date: Date
    },
    indexing: {
      enabled: Boolean,
      searchable: Boolean,
      tags: [String],
      completed: Boolean,
      date: Date
    }
  },
  security: {
    encryption: {
      algorithm: String,
      keyLength: Number,
      status: String
    },
    access: {
      controlled: Boolean,
      authorizedUsers: [String],
      auditTrail: [{
        user: String,
        action: String,
        timestamp: Date,
        ipAddress: String
      }]
    },
    watermark: {
      enabled: Boolean,
      type: String,
      content: String
    }
  },
  storage: {
    location: String,
    tier: {
      type: String,
      enum: ['hot', 'warm', 'cold', 'archive']
    },
    redundancy: Number,
    backup: Boolean,
    retention: {
      period: Number, // in days
      policy: String,
      autoDelete: Boolean
    }
  },
  chainHash: String,
  createdBy: String,
  processingDate: Date,
  lastAccessed: Date,
  accessCount: Number
}, { timestamps: true });

module.exports = {
  VideoSession: mongoose.model('VideoSession', VideoSessionSchema),
  CourtroomSession: mongoose.model('CourtroomSession', CourtroomSessionSchema),
  Recording: mongoose.model('Recording', RecordingSchema)
};