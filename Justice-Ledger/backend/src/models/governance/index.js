/**
 * Governance & Compliance - Models Index
 * Export all governance and compliance models
 * 
 * @author MiniMax Agent
 * @version 1.0.0
 * @date 2025-11-22
 */

// Oversight Systems
const {
  CitizenOversight,
  JudicialPerformance,
  PoliceAccountability,
  BudgetTransparency,
  PublicFeedback
} = require('./OversightSystems');

// Regulatory Compliance Systems
const {
  ComplianceRule,
  RegulatoryUpdate,
  CrossJurisdiction,
  InternationalStandard
} = require('./RegulatoryCompliance');

module.exports = {
  // Democratic Oversight Models
  CitizenOversight,
  JudicialPerformance,
  PoliceAccountability,
  BudgetTransparency,
  PublicFeedback,
  
  // Regulatory Compliance Models
  ComplianceRule,
  RegulatoryUpdate,
  CrossJurisdiction,
  InternationalStandard,
  
  // Model Collections for easy access
  oversightModels: {
    citizenOversight: CitizenOversight,
    judicialPerformance: JudicialPerformance,
    policeAccountability: PoliceAccountability,
    budgetTransparency: BudgetTransparency,
    publicFeedback: PublicFeedback
  },
  
  complianceModels: {
    complianceRule: ComplianceRule,
    regulatoryUpdate: RegulatoryUpdate,
    crossJurisdiction: CrossJurisdiction,
    internationalStandard: InternationalStandard
  },
  
  // All Models
  allModels: {
    citizenOversight: CitizenOversight,
    judicialPerformance: JudicialPerformance,
    policeAccountability: PoliceAccountability,
    budgetTransparency: BudgetTransparency,
    publicFeedback: PublicFeedback,
    complianceRule: ComplianceRule,
    regulatoryUpdate: RegulatoryUpdate,
    crossJurisdiction: CrossJurisdiction,
    internationalStandard: InternationalStandard
  }
};