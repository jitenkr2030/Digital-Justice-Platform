const express = require('express');
const router = express.Router();

/**
 * VICTIM SUPPORT PORTAL - Trauma Counseling and Witness Protection
 * Comprehensive support services for victims and witnesses of crimes
 */

// Create victim support case
router.post('/create', async (req, res) => {
  try {
    const {
      victimInfo,
      caseInfo,
      supportType, // immediate, ongoing, witness_protection
      traumaLevel, // mild, moderate, severe, critical
      immediateNeeds,
      witnessStatus,
      safetyConcerns,
      familySituation
    } = req.body;

    const supportCase = {
      caseId: generateSupportId(),
      module: 'victim_support',
      createdAt: new Date().toISOString(),
      status: 'active',
      priority: calculatePriority(traumaLevel),
      data: {
        victimInfo: {
          personal: victimInfo.personal,
          contact: victimInfo.contact,
          demographics: victimInfo.demographics,
          vulnerabilities: victimInfo.vulnerabilities,
          languages: victimInfo.languages,
          disabilities: victimInfo.disabilities
        },
        caseInfo: {
          relatedCaseId: caseInfo.relatedCaseId,
          crimeType: caseInfo.crimeType,
          severity: caseInfo.severity,
          investigationStage: caseInfo.investigationStage,
          prosecutionStage: caseInfo.prosecutionStage
        },
        supportType,
        traumaLevel,
        immediateNeeds: {
          medical: immediateNeeds.medical || false,
          psychological: immediateNeeds.psychological || false,
          legal: immediateNeeds.legal || false,
          financial: immediateNeeds.financial || false,
          safety: immediateNeeds.safety || false,
          housing: immediateNeeds.housing || false
        },
        witnessStatus: {
          isWitness: witnessStatus.isWitness,
          willingToTestify: witnessStatus.willingToTestify,
          concerns: witnessStatus.concerns,
          protectionLevel: witnessStatus.protectionLevel || 'none'
        },
        safetyConcerns: {
          threats: safetyConcerns.threats || false,
          harassment: safetyConcerns.harassment || false,
          intimidation: safetyConcerns.intimidation || false,
          retaliation: safetyConcerns.retaliation || false,
          familySafety: safetyConcerns.familySafety || false
        },
        familySituation: {
          dependents: familySituation.dependents || [],
          caregiverSupport: familySituation.caregiverSupport || false,
          financialDependents: familySituation.financialDependents || [],
          specialNeeds: familySituation.specialNeeds || []
        },
        servicesProvided: {
          counseling: [],
          legal: [],
          medical: [],
          financial: [],
          other: []
        },
        timeline: [{
          action: 'case_created',
          timestamp: new Date().toISOString(),
          performedBy: req.user.id,
          details: 'Initial support case created'
        }]
      }
    };

    // Store in blockchain for security and transparency
    const blockchainHash = await blockchainService.storeEvidence({
      type: 'victim_support_case',
      data: supportCase,
      sensitive: true
    });

    supportCase.blockchainHash = blockchainHash;

    await saveSupportCase(supportCase);

    res.status(201).json({
      success: true,
      case: supportCase,
      message: 'Victim support case created successfully'
    });

  } catch (error) {
    console.error('Victim support case creation error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get support cases with filtering
router.get('/cases', async (req, res) => {
  try {
    const {
      status,
      supportType,
      traumaLevel,
      crimeType,
      ageGroup,
      urgency,
      caseworker,
      limit = 50,
      page = 1
    } = req.query;

    const filters = {};
    if (status) filters['data.status'] = status;
    if (supportType) filters['data.supportType'] = supportType;
    if (traumaLevel) filters['data.traumaLevel'] = traumaLevel;
    if (crimeType) filters['data.caseInfo.crimeType'] = crimeType;
    if (urgency) filters['data.priority'] = urgency;
    if (caseworker) filters['assignedCaseworker'] = caseworker;

    const cases = await findSupportCases(filters, {
      limit: parseInt(limit),
      skip: (parseInt(page) - 1) * parseInt(limit),
      sort: { 'data.priority': -1, createdAt: -1 }
    });

    const total = await countSupportCases(filters);

    res.json({
      success: true,
      cases,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit))
      }
    });

  } catch (error) {
    console.error('Support cases retrieval error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Schedule counseling session
router.post('/counseling/schedule/:caseId', async (req, res) => {
  try {
    const { caseId } = req.params;
    const {
      counselorId,
      sessionType, // individual, family, group, crisis
      date,
      time,
      duration,
      location,
      virtual,
      specialRequirements
    } = req.body;

    const session = {
      sessionId: generateSessionId(),
      caseId,
      counselorId,
      sessionType,
      scheduledDate: new Date(`${date}T${time}`).toISOString(),
      duration: duration || 60, // minutes
      location,
      virtual: virtual || false,
      specialRequirements,
      status: 'scheduled',
      createdAt: new Date().toISOString(),
      reminders: [
        {
          type: '24_hours',
          sent: false,
          scheduledFor: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
        },
        {
          type: '1_hour',
          sent: false,
          scheduledFor: new Date(Date.now() + 60 * 60 * 1000).toISOString()
        }
      ]
    };

    // Update case timeline
    const caseData = await getSupportCaseById(caseId);
    caseData.data.timeline.push({
      action: 'counseling_scheduled',
      timestamp: new Date().toISOString(),
      details: `Counseling session scheduled with counselor ${counselorId}`
    });

    await updateSupportCase(caseId, caseData);

    // Send confirmation to victim
    await sendConfirmationToVictim(caseData.data.victimInfo.contact, session);

    res.json({
      success: true,
      session,
      message: 'Counseling session scheduled successfully'
    });

  } catch (error) {
    console.error('Counseling session scheduling error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Crisis intervention
router.post('/crisis/:caseId', async (req, res) => {
  try {
    const { caseId } = req.params;
    const {
      crisisType, // suicidal, violent, panic, dissociation
      severity, // mild, moderate, severe
      immediateActions,
      requiredResources,
      followUp
    } = req.body;

    const crisisIntervention = {
      interventionId: generateInterventionId(),
      caseId,
      crisisType,
      severity,
      reportedAt: new Date().toISOString(),
      reportedBy: req.user.id,
      immediateActions,
      requiredResources,
      followUp: {
        timeline: followUp.timeline || [],
        resources: followUp.resources || [],
        nextAssessment: followUp.nextAssessment || null
      },
      status: 'active',
      resolvedAt: null,
      resolution: null
    };

    // Mark case as crisis
    const caseData = await getSupportCaseById(caseId);
    caseData.data.priority = 'critical';
    caseData.data.crisisIntervention = crisisIntervention;
    
    // Notify relevant personnel
    await notifyCrisisTeam(crisisIntervention);

    await updateSupportCase(caseId, caseData);

    res.json({
      success: true,
      intervention: crisisIntervention,
      message: 'Crisis intervention activated successfully'
    });

  } catch (error) {
    console.error('Crisis intervention error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Witness protection enrollment
router.post('/witness-protection/:caseId', async (req, res) => {
  try {
    const { caseId } = req.params;
    const {
      protectionLevel, // basic, moderate, high, maximum
      threatAssessment,
      protectionMeasures,
      relocation,
      identityChange,
      familyInclusion
    } = req.body;

    const protectionCase = {
      protectionId: generateProtectionId(),
      caseId,
      protectionLevel,
      threatAssessment,
      protectionMeasures,
      relocation: {
        required: relocation.required || false,
        destination: relocation.destination || null,
        timeline: relocation.timeline || null,
        funding: relocation.funding || null
      },
      identityChange: {
        required: identityChange.required || false,
        documents: identityChange.documents || [],
        timeline: identityChange.timeline || null
      },
      familyInclusion: {
        included: familyInclusion.included || false,
        members: familyInclusion.members || [],
        consent: familyInclusion.consent || false
      },
      enrollmentDate: new Date().toISOString(),
      enrolledBy: req.user.id,
      status: 'active',
      reviewDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString() // 90 days
    };

    // Update case with witness protection status
    const caseData = await getSupportCaseById(caseId);
    caseData.data.witnessStatus.protectionLevel = protectionLevel;
    caseData.data.witnessStatus.protectionCase = protectionCase;

    await updateSupportCase(caseId, caseData);

    // Initiate protection protocol
    await initiateProtectionProtocol(protectionCase);

    res.json({
      success: true,
      protection: protectionCase,
      message: 'Witness protection enrolled successfully'
    });

  } catch (error) {
    console.error('Witness protection enrollment error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Financial assistance requests
router.post('/financial-assistance/:caseId', async (req, res) => {
  try {
    const { caseId } = req.params;
    const {
      assistanceType, // emergency, medical, legal, subsistence
      amount,
      purpose,
      duration,
      urgency,
      supportingDocuments
    } = req.body;

    const assistanceRequest = {
      requestId: generateAssistanceId(),
      caseId,
      assistanceType,
      amount,
      purpose,
      duration,
      urgency,
      supportingDocuments,
      requestedAt: new Date().toISOString(),
      requestedBy: req.user.id,
      status: 'pending_review',
      approvedAmount: null,
      approvalDate: null,
      disbursementDate: null,
      auditTrail: [{
        action: 'request_submitted',
        timestamp: new Date().toISOString(),
        by: req.user.id,
        details: `Financial assistance requested: ${assistanceType} - ${amount}`
      }]
    };

    // Add to case timeline
    const caseData = await getSupportCaseById(caseId);
    caseData.data.timeline.push({
      action: 'financial_assistance_requested',
      timestamp: new Date().toISOString(),
      details: `${assistanceType} assistance of ${amount} requested`
    });

    await updateSupportCase(caseId, caseData);

    // Route to appropriate authority
    const approvalResult = await routeForApproval(assistanceRequest);

    res.json({
      success: true,
      request: assistanceRequest,
      routing: approvalResult,
      message: 'Financial assistance request submitted successfully'
    });

  } catch (error) {
    console.error('Financial assistance request error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Progress tracking and reporting
router.get('/progress/:caseId', async (req, res) => {
  try {
    const { caseId } = req.params;
    const caseData = await getSupportCaseById(caseId);

    const progress = {
      caseId,
      currentStatus: caseData.data.status,
      traumaLevel: caseData.data.traumaLevel,
      supportDuration: calculateSupportDuration(caseData.createdAt),
      services: {
        counseling: {
          sessionsCompleted: caseData.data.servicesProvided.counseling.length,
          lastSession: caseData.data.servicesProvided.counseling.slice(-1)[0]?.date || null,
          progress: assessCounselingProgress(caseData.data.servicesProvided.counseling)
        },
        legal: {
          servicesCompleted: caseData.data.servicesProvided.legal.length,
          pendingServices: getPendingLegalServices(caseData)
        },
        medical: {
          servicesCompleted: caseData.data.servicesProvided.medical.length,
          followUpRequired: checkMedicalFollowUp(caseData.data.servicesProvided.medical)
        },
        financial: {
          assistanceProvided: caseData.data.servicesProvided.financial.length,
          currentNeeds: assessFinancialNeeds(caseData.data)
        }
      },
      riskFactors: identifyRiskFactors(caseData.data),
      recommendations: generateSupportRecommendations(caseData.data),
      nextActions: generateNextActions(caseData.data),
      lastUpdated: new Date().toISOString()
    };

    res.json({
      success: true,
      progress
    });

  } catch (error) {
    console.error('Progress tracking error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Generate victim impact report
router.get('/impact-report/:caseId', async (req, res) => {
  try {
    const { caseId } = req.params;
    const caseData = await getSupportCaseById(caseId);

    const report = {
      caseId,
      reportType: 'victim_impact_assessment',
      generatedAt: new Date().toISOString(),
      generatedBy: req.user.id,
      confidentiality: 'restricted',
      summary: {
        victimDemographics: caseData.data.victimInfo.demographics,
        crimeType: caseData.data.caseInfo.crimeType,
        traumaLevel: caseData.data.traumaLevel,
        supportDuration: calculateSupportDuration(caseData.createdAt),
        servicesAccessed: calculateServicesAccessed(caseData.data)
      },
      impactAssessment: {
        physical: assessPhysicalImpact(caseData),
        psychological: assessPsychologicalImpact(caseData),
        social: assessSocialImpact(caseData),
        economic: assessEconomicImpact(caseData),
        legal: assessLegalImpact(caseData)
      },
      recoveryProgress: {
        copingSkills: assessCopingSkills(caseData.data.servicesProvided.counseling),
        supportNetwork: assessSupportNetwork(caseData.data.familySituation),
        stability: assessStability(caseData.data),
        outlook: assessOutlook(caseData)
      },
      recommendations: generateImpactReportRecommendations(caseData.data),
      safetyAssessment: assessSafety(caseData.data),
      futureNeeds: identifyFutureNeeds(caseData.data)
    };

    res.json({
      success: true,
      report
    });

  } catch (error) {
    console.error('Impact report generation error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Helper functions
function generateSupportId() {
  return `VSP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function generateSessionId() {
  return `SESSION-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function generateInterventionId() {
  return `CRISIS-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function generateProtectionId() {
  return `PROTECT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function generateAssistanceId() {
  return `ASSIST-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function calculatePriority(traumaLevel) {
  const priorities = {
    'critical': 'critical',
    'severe': 'high',
    'moderate': 'medium',
    'mild': 'low'
  };
  return priorities[traumaLevel] || 'medium';
}

async function sendConfirmationToVictim(contactInfo, session) {
  // Implementation for sending confirmation
  console.log('Sending confirmation to victim:', contactInfo.email);
}

async function notifyCrisisTeam(intervention) {
  // Implementation for crisis team notification
  const team = ['crisis_counselor', 'supervisor', 'medical_team', 'security'];
  console.log('Notifying crisis team:', team);
}

async function initiateProtectionProtocol(protectionCase) {
  // Implementation for protection protocol
  console.log('Initiating protection protocol:', protectionCase.protectionLevel);
}

async function routeForApproval(request) {
  // Implementation for routing to approval
  return {
    authority: 'victim_services_director',
    deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString()
  };
}

function calculateSupportDuration(startDate) {
  const start = new Date(startDate);
  const now = new Date();
  const diffTime = Math.abs(now - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return `${diffDays} days`;
}

function assessCounselingProgress(counselingServices) {
  if (counselingServices.length === 0) return 'No sessions';
  if (counselingServices.length < 5) return 'Initial progress';
  if (counselingServices.length < 15) return 'Steady progress';
  return 'Significant improvement';
}

function getPendingLegalServices(caseData) {
  return caseData.caseInfo.prosecutionStage === 'pre_trial' ? ['preparation', 'witness_preparation'] : [];
}

function checkMedicalFollowUp(medicalServices) {
  return medicalServices.filter(s => s.followUpRequired).length > 0;
}

function assessFinancialNeeds(caseData) {
  const needs = [];
  if (caseData.immediateNeeds.financial) needs.push('Emergency financial assistance');
  if (caseData.familySituation.financialDependents.length > 0) needs.push('Family support');
  return needs;
}

function identifyRiskFactors(data) {
  const risks = [];
  if (data.traumaLevel === 'severe') risks.push('High trauma level');
  if (data.witnessStatus.willingToTestify === false) risks.push('Reluctant witness');
  if (data.safetyConcerns.threats) risks.push('Active threats');
  if (data.victimInfo.vulnerabilities.includes('minor')) risks.push('Minor victim');
  return risks;
}

function generateSupportRecommendations(data) {
  const recommendations = [];
  if (data.traumaLevel === 'severe') recommendations.push('Intensive counseling recommended');
  if (data.immediateNeeds.safety) recommendations.push('Safety planning required');
  if (data.witnessStatus.protectionLevel !== 'none') recommendations.push('Protection review needed');
  return recommendations;
}

function generateNextActions(data) {
  const actions = [];
  if (data.servicesProvided.counseling.length === 0) actions.push('Schedule initial counseling session');
  if (data.supportType === 'witness_protection') actions.push('Complete protection assessment');
  if (data.immediateNeeds.medical) actions.push('Arrange medical examination');
  return actions;
}

function calculateServicesAccessed(data) {
  return {
    counseling: data.servicesProvided.counseling.length,
    legal: data.servicesProvided.legal.length,
    medical: data.servicesProvided.medical.length,
    financial: data.servicesProvided.financial.length
  };
}

function assessPhysicalImpact(caseData) {
  return {
    injuries: 'Assessed by medical team',
    disabilities: caseData.victimInfo.disabilities || [],
    medicalNeeds: caseData.immediateNeeds.medical
  };
}

function assessPsychologicalImpact(caseData) {
  return {
    traumaLevel: caseData.data.traumaLevel,
    symptoms: ['flashbacks', 'anxiety', 'sleep_disturbance'],
    coping: 'Variable'
  };
}

function assessSocialImpact(caseData) {
  return {
    family: caseData.data.familySituation.dependents.length,
    support: 'Varies by case',
    isolation: caseData.data.victimInfo.vulnerabilities.includes('elderly')
  };
}

function assessEconomicImpact(caseData) {
  return {
    income: 'Affected',
    expenses: 'Increased due to legal proceedings',
    assistance: 'Required'
  };
}

function assessLegalImpact(caseData) {
  return {
    court: 'Active participation required',
    testimony: caseData.data.witnessStatus.isWitness,
    preparation: 'Ongoing'
  };
}

function assessCopingSkills(counselingServices) {
  return counselingServices.length > 10 ? 'Good' : 'Developing';
}

function assessSupportNetwork(familySituation) {
  return familySituation.dependents.length > 0 ? 'Family support available' : 'Limited support';
}

function assessStability(data) {
  return data.immediateNeeds.housing ? 'Unstable housing' : 'Stable housing';
}

function assessOutlook(caseData) {
  const progress = caseData.data.servicesProvided.counseling.length;
  return progress > 15 ? 'Positive outlook' : 'Guarded prognosis';
}

function generateImpactReportRecommendations(data) {
  return [
    'Continue current support services',
    'Monitor for trauma symptoms',
    'Prepare for court testimony',
    'Develop long-term support plan'
  ];
}

function assessSafety(data) {
  return {
    threats: data.safetyConcerns.threats,
    protection: data.witnessStatus.protectionLevel !== 'none',
    overall: data.safetyConcerns.threats ? 'At risk' : 'Safe with precautions'
  };
}

function identifyFutureNeeds(data) {
  return [
    'Ongoing counseling',
    'Legal advocacy',
    'Financial planning',
    'Long-term protection (if applicable)'
  ];
}

// Mock database functions
async function saveSupportCase(caseData) {
  console.log('Saving victim support case:', caseData.caseId);
}

async function getSupportCaseById(caseId) {
  return {
    caseId,
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days ago
    data: {
      status: 'active',
      priority: 'high',
      traumaLevel: 'moderate',
      victimInfo: {
        demographics: { age: 35, gender: 'female' },
        vulnerabilities: [],
        languages: ['English', 'Hindi'],
        disabilities: []
      },
      caseInfo: {
        crimeType: 'assault',
        prosecutionStage: 'pre_trial'
      },
      supportType: 'ongoing',
      immediateNeeds: {
        medical: false,
        psychological: true,
        legal: true,
        financial: false,
        safety: true,
        housing: false
      },
      witnessStatus: {
        isWitness: true,
        willingToTestify: true,
        concerns: [],
        protectionLevel: 'basic'
      },
      safetyConcerns: {
        threats: false,
        harassment: false,
        intimidation: false,
        retaliation: false,
        familySafety: false
      },
      familySituation: {
        dependents: ['spouse', '2 children'],
        caregiverSupport: true,
        financialDependents: ['spouse', '2 children'],
        specialNeeds: []
      },
      servicesProvided: {
        counseling: [
          { date: '2024-01-15', type: 'individual', progress: 'good' },
          { date: '2024-01-22', type: 'individual', progress: 'good' }
        ],
        legal: [{ service: 'legal_advocacy', status: 'ongoing' }],
        medical: [],
        financial: [],
        other: []
      },
      timeline: []
    }
  };
}

async function findSupportCases(filters, options) {
  return [];
}

async function countSupportCases(filters) {
  return 0;
}

async function updateSupportCase(caseId, caseData) {
  console.log('Updating victim support case:', caseId);
}

const blockchainService = {
  storeEvidence: async (data) => {
    return 'blockchain_hash_' + Date.now();
  }
};

module.exports = router;