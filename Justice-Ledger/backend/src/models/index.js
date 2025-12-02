/**
 * JusticeLedger OS - Database Models Index
 * Exports all database models for the application
 */

const mongoose = require('mongoose');

// Mobile Applications Models
const MobileApplications = require('./MobileApplications');

module.exports = {
  // Mobile Applications Models
  UserDevice: MobileApplications.UserDevice,
  OfflineData: MobileApplications.OfflineData,
  VoiceRecognition: MobileApplications.VoiceRecognition,
  BiometricAuth: MobileApplications.BiometricAuth,
  LocationTracking: MobileApplications.LocationTracking,
  GeoFence: MobileApplications.GeoFence,
  AccessibilitySettings: MobileApplications.AccessibilitySettings,
  MobileNotification: MobileApplications.MobileNotification,
  SyncQueue: MobileApplications.SyncQueue,

  // Utility function to get all models
  getAllModels: () => ({
    UserDevice: MobileApplications.UserDevice,
    OfflineData: MobileApplications.OfflineData,
    VoiceRecognition: MobileApplications.VoiceRecognition,
    BiometricAuth: MobileApplications.BiometricAuth,
    LocationTracking: MobileApplications.LocationTracking,
    GeoFence: MobileApplications.GeoFence,
    AccessibilitySettings: MobileApplications.AccessibilitySettings,
    MobileNotification: MobileApplications.MobileNotification,
    SyncQueue: MobileApplications.SyncQueue
  })
};