// Integration Systems Models Index
// Exports all integration and interoperability models

const mongoose = require('mongoose');

// Core Integration System Model
const IntegrationSystems = require('./IntegrationSystems');

// Government Integration Models
const {
  AadhaarIntegration,
  GSTIntegration,
  RBIBanking,
  NCRBDatabase,
  CCTNSIntegration,
  ECourtsIntegration
} = require('./GovernmentIntegration');

// International Integration Models
const {
  INTERPOLIntegration,
  EuropolIntegration,
  UNODCStandards,
  ISO27001Compliance,
  DataExchange
} = require('./InternationalIntegration');

// Export all models
module.exports = {
  // Core Models
  IntegrationSystems,

  // Government Integration Models
  AadhaarIntegration,
  GSTIntegration,
  RBIBanking,
  NCRBDatabase,
  CCTNSIntegration,
  ECourtsIntegration,

  // International Integration Models
  INTERPOLIntegration,
  EuropolIntegration,
  UNODCStandards,
  ISO27001Compliance,
  DataExchange,

  // Model collections mapping for reference
  collections: {
    integration_systems: 'IntegrationSystems',
    aadhaar_integration: 'AadhaarIntegration',
    gst_integration: 'GSTIntegration',
    rbi_banking_integration: 'RBIBanking',
    ncrb_database_integration: 'NCRBDatabase',
    cctns_integration: 'CCTNSIntegration',
    ecourts_integration: 'ECourtsIntegration',
    interpol_integration: 'INTERPOLIntegration',
    europol_integration: 'EuropolIntegration',
    unodc_standards: 'UNODCStandards',
    iso27001_compliance: 'ISO27001Compliance',
    data_exchange: 'DataExchange'
  },

  // System type mappings
  systemTypes: {
    GOVERNMENT: {
      AADHAAR: 'government_aadhaar',
      GST: 'government_gst',
      RBI_BANKING: 'government_rbi_banking',
      NCRB: 'government_ncrb',
      CCTNS: 'government_cctns',
      E_COURTS: 'government_ecourts'
    },
    INTERNATIONAL: {
      INTERPOL: 'international_interpol',
      EUROPOL: 'international_europol',
      UNODC: 'international_unodc',
      ISO27001: 'certification_iso27001'
    }
  },

  // Integration status options
  integrationStatuses: {
    ACTIVE: 'active',
    INACTIVE: 'inactive',
    PENDING: 'pending',
    MAINTENANCE: 'maintenance',
    FAILED: 'failed'
  },

  // Security levels
  securityLevels: {
    BASIC: 'basic',
    ENHANCED: 'enhanced',
    GOVERNMENT_GRADE: 'government_grade',
    HIGHEST: '最高级别'
  },

  // Helper function to get all model names
  getAllModelNames: () => {
    return [
      'IntegrationSystems',
      'AadhaarIntegration',
      'GSTIntegration', 
      'RBIBanking',
      'NCRBDatabase',
      'CCTNSIntegration',
      'ECourtsIntegration',
      'INTERPOLIntegration',
      'EuropolIntegration',
      'UNODCStandards',
      'ISO27001Compliance',
      'DataExchange'
    ];
  },

  // Helper function to get model by collection name
  getModelByCollection: (collectionName) => {
    const mapping = {
      'integration_systems': IntegrationSystems,
      'aadhaar_integration': AadhaarIntegration,
      'gst_integration': GSTIntegration,
      'rbi_banking_integration': RBIBanking,
      'ncrb_database_integration': NCRBDatabase,
      'cctns_integration': CCTNSIntegration,
      'ecourts_integration': ECourtsIntegration,
      'interpol_integration': INTERPOLIntegration,
      'europol_integration': EuropolIntegration,
      'unodc_standards': UNODCStandards,
      'iso27001_compliance': ISO27001Compliance,
      'data_exchange': DataExchange
    };
    
    return mapping[collectionName];
  },

  // Connection status checker
  checkModelConnections: async () => {
    const connectionStatus = {};
    
    try {
      // Test core connection
      const coreCount = await IntegrationSystems.countDocuments();
      connectionStatus.IntegrationSystems = { connected: true, records: coreCount };
    } catch (error) {
      connectionStatus.IntegrationSystems = { connected: false, error: error.message };
    }

    try {
      // Test government integrations
      const aadhaarCount = await AadhaarIntegration.countDocuments();
      connectionStatus.AadhaarIntegration = { connected: true, records: aadhaarCount };
    } catch (error) {
      connectionStatus.AadhaarIntegration = { connected: false, error: error.message };
    }

    try {
      const gstCount = await GSTIntegration.countDocuments();
      connectionStatus.GSTIntegration = { connected: true, records: gstCount };
    } catch (error) {
      connectionStatus.GSTIntegration = { connected: false, error: error.message };
    }

    try {
      const rbiCount = await RBIBanking.countDocuments();
      connectionStatus.RBIBanking = { connected: true, records: rbiCount };
    } catch (error) {
      connectionStatus.RBIBanking = { connected: false, error: error.message };
    }

    try {
      const ncrbCount = await NCRBDatabase.countDocuments();
      connectionStatus.NCRBDatabase = { connected: true, records: ncrbCount };
    } catch (error) {
      connectionStatus.NCRBDatabase = { connected: false, error: error.message };
    }

    try {
      const cctnsCount = await CCTNSIntegration.countDocuments();
      connectionStatus.CCTNSIntegration = { connected: true, records: cctnsCount };
    } catch (error) {
      connectionStatus.CCTNSIntegration = { connected: false, error: error.message };
    }

    try {
      const ecourtsCount = await ECourtsIntegration.countDocuments();
      connectionStatus.ECourtsIntegration = { connected: true, records: ecourtsCount };
    } catch (error) {
      connectionStatus.ECourtsIntegration = { connected: false, error: error.message };
    }

    try {
      const interpolCount = await INTERPOLIntegration.countDocuments();
      connectionStatus.INTERPOLIntegration = { connected: true, records: interpolCount };
    } catch (error) {
      connectionStatus.INTERPOLIntegration = { connected: false, error: error.message };
    }

    try {
      const europolCount = await EuropolIntegration.countDocuments();
      connectionStatus.EuropolIntegration = { connected: true, records: europolCount };
    } catch (error) {
      connectionStatus.EuropolIntegration = { connected: false, error: error.message };
    }

    try {
      const unodcCount = await UNODCStandards.countDocuments();
      connectionStatus.UNODCStandards = { connected: true, records: unodcCount };
    } catch (error) {
      connectionStatus.UNODCStandards = { connected: false, error: error.message };
    }

    try {
      const isoCount = await ISO27001Compliance.countDocuments();
      connectionStatus.ISO27001Compliance = { connected: true, records: isoCount };
    } catch (error) {
      connectionStatus.ISO27001Compliance = { connected: false, error: error.message };
    }

    try {
      const exchangeCount = await DataExchange.countDocuments();
      connectionStatus.DataExchange = { connected: true, records: exchangeCount };
    } catch (error) {
      connectionStatus.DataExchange = { connected: false, error: error.message };
    }

    return connectionStatus;
  }
};