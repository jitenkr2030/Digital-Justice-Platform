const mongoose = require('mongoose');

/**
 * Mobile Application Database Models for JusticeLedger OS
 * Supports offline-first architecture with synchronization capabilities
 */

const userDeviceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  deviceId: { type: String, required: true, unique: true },
  deviceType: { type: String, enum: ['ios', 'android'], required: true },
  deviceName: { type: String, required: true },
  osVersion: { type: String, required: true },
  appVersion: { type: String, required: true },
  lastSyncAt: { type: Date, default: Date.now },
  registrationDate: { type: Date, default: Date.now },
  isActive: { type: Boolean, default: true },
  pushToken: { type: String },
  biometricEnabled: { type: Boolean, default: false },
  language: { type: String, default: 'en' },
  accessibility: {
    largeText: { type: Boolean, default: false },
    screenReader: { type: Boolean, default: false },
    voiceNavigation: { type: Boolean, default: false }
  }
});

const offlineDataSchema = new mongoose.Schema({
  deviceId: { type: String, required: true },
  tableName: { type: String, required: true },
  recordId: { type: String, required: true },
  operation: { type: String, enum: ['CREATE', 'UPDATE', 'DELETE'], required: true },
  data: { type: mongoose.Schema.Types.Mixed, required: true },
  timestamp: { type: Date, default: Date.now },
  synced: { type: Boolean, default: false },
  conflictResolved: { type: Boolean, default: false },
  retryCount: { type: Number, default: 0 },
  errorMessage: { type: String }
});

const voiceRecognitionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  deviceId: { type: String, required: true },
  sessionId: { type: String, required: true },
  audioUrl: { type: String },
  transcribedText: { type: String },
  confidence: { type: Number, min: 0, max: 1 },
  language: { type: String, default: 'en' },
  duration: { type: Number }, // in seconds
  context: { 
    type: { type: String, enum: ['evidence', 'testimony', 'case_note', 'general'] },
    referenceId: { type: mongoose.Schema.Types.ObjectId }
  },
  processed: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  blockchainHash: { type: String }
});

const biometricAuthSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  deviceId: { type: String, required: true },
  authType: { type: String, enum: ['fingerprint', 'face', 'iris'], required: true },
  biometricId: { type: String, required: true },
  isEnabled: { type: Boolean, default: true },
  lastUsed: { type: Date, default: Date.now },
  successCount: { type: Number, default: 0 },
  failureCount: { type: Number, default: 0 },
  lastFailure: { type: Date },
  securityLevel: { type: String, enum: ['basic', 'enhanced'], default: 'basic' },
  encryptedTemplate: { type: String } // Encrypted biometric template
});

const locationTrackingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  deviceId: { type: String, required: true },
  caseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Case' },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  accuracy: { type: Number },
  altitude: { type: Number },
  speed: { type: Number },
  heading: { type: Number },
  timestamp: { type: Date, default: Date.now },
  locationType: { type: String, enum: ['evidence', 'crime_scene', 'patrol', 'case_visit', 'general'], default: 'general' },
  address: { type: String },
  geoFence: {
    fenceId: { type: mongoose.Schema.Types.ObjectId },
    fenceName: { type: String },
    isInside: { type: Boolean }
  },
  proofType: { type: String, enum: ['timestamp', 'photo', 'video', 'qr_code'], default: 'timestamp' },
  proofData: { type: String }, // URL or encoded proof data
  blockchainHash: { type: String }
});

const geoFenceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  center: {
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true }
  },
  radius: { type: Number, required: true }, // in meters
  shape: { type: String, enum: ['circle', 'polygon'], default: 'circle' },
  polygon: [{
    latitude: Number,
    longitude: Number
  }],
  purpose: { type: String, enum: ['crime_scene', 'evidence_storage', 'patrol_zone', 'court_area', 'police_station'], required: true },
  caseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Case' },
  isActive: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  validFrom: { type: Date, default: Date.now },
  validUntil: { type: Date },
  alerts: {
    entry: { type: Boolean, default: true },
    exit: { type: Boolean, default: true },
    dwell: { type: Boolean, default: false }
  },
  createdAt: { type: Date, default: Date.now }
});

const accessibilitySettingsSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  deviceId: { type: String, required: true },
  settings: {
    language: { type: String, default: 'en' },
    fontSize: { type: String, enum: ['small', 'normal', 'large', 'extra_large'], default: 'normal' },
    highContrast: { type: Boolean, default: false },
    screenReader: { type: Boolean, default: false },
    voiceNavigation: { type: Boolean, default: false },
    hapticFeedback: { type: Boolean, default: true },
    colorBlindSupport: { type: String, enum: ['none', 'protanopia', 'deuteranopia', 'tritanopia'], default: 'none' },
    reducedMotion: { type: Boolean, default: false },
    captionedVideos: { type: Boolean, default: true },
    audioDescriptions: { type: Boolean, default: false }
  },
  wcagCompliance: {
    level: { type: String, enum: ['A', 'AA', 'AAA'], default: 'AA' },
    lastAudit: { type: Date },
    issues: [String],
    recommendations: [String]
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const mobileNotificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  deviceId: { type: String, required: true },
  title: { type: String, required: true },
  body: { type: String, required: true },
  type: { type: String, enum: ['case_update', 'hearing_reminder', 'urgent', 'system', 'geo_fence'], required: true },
  priority: { type: String, enum: ['low', 'normal', 'high', 'urgent'], default: 'normal' },
  data: { type: mongoose.Schema.Types.Mixed },
  scheduledFor: { type: Date },
  sentAt: { type: Date },
  deliveredAt: { type: Date },
  readAt: { type: Date },
  actionButtons: [{
    text: String,
    action: String,
    style: { type: String, enum: ['default', 'cancel', 'destructive'] }
  }],
  imageUrl: { type: String },
  deepLink: { type: String }
});

const syncQueueSchema = new mongoose.Schema({
  deviceId: { type: String, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  operation: { type: String, enum: ['push', 'pull'], required: true },
  tableName: { type: String, required: true },
  recordId: { type: String, required: true },
  data: { type: mongoose.Schema.Types.Mixed, required: true },
  timestamp: { type: Date, default: Date.now },
  priority: { type: String, enum: ['low', 'normal', 'high'], default: 'normal' },
  retryCount: { type: Number, default: 0 },
  maxRetries: { type: Number, default: 3 },
  status: { type: String, enum: ['pending', 'processing', 'completed', 'failed'], default: 'pending' },
  errorMessage: { type: String },
  conflictResolution: {
    strategy: { type: String, enum: ['server_wins', 'client_wins', 'manual_merge'], default: 'server_wins' },
    resolved: { type: Boolean, default: false },
    resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    resolvedAt: { type: Date }
  }
});

// Create indexes for performance
userDeviceSchema.index({ userId: 1, deviceId: 1 }, { unique: true });
offlineDataSchema.index({ deviceId: 1, synced: 1, timestamp: 1 });
voiceRecognitionSchema.index({ userId: 1, createdAt: 1 });
biometricAuthSchema.index({ userId: 1, deviceId: 1 });
locationTrackingSchema.index({ userId: 1, timestamp: -1 });
locationTrackingSchema.index({ latitude: 1, longitude: 1 });
geoFenceSchema.index({ center: '2dsphere' });
syncQueueSchema.index({ deviceId: 1, status: 1, priority: -1 });

module.exports = {
  UserDevice: mongoose.model('UserDevice', userDeviceSchema),
  OfflineData: mongoose.model('OfflineData', offlineDataSchema),
  VoiceRecognition: mongoose.model('VoiceRecognition', voiceRecognitionSchema),
  BiometricAuth: mongoose.model('BiometricAuth', biometricAuthSchema),
  LocationTracking: mongoose.model('LocationTracking', locationTrackingSchema),
  GeoFence: mongoose.model('GeoFence', geoFenceSchema),
  AccessibilitySettings: mongoose.model('AccessibilitySettings', accessibilitySettingsSchema),
  MobileNotification: mongoose.model('MobileNotification', mobileNotificationSchema),
  SyncQueue: mongoose.model('SyncQueue', syncQueueSchema)
};