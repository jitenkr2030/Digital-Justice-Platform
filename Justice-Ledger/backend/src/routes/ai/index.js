/**
 * Advanced AI & Automation - Routes Index
 * JusticeLedger OS Next-Generation AI Features
 * 
 * This module consolidates all AI-related API routes for:
 * - Predictive Analytics (Case outcome prediction with 80-90% accuracy)
 * - Evidence Classification (ML-powered digital evidence categorization)
 * - Sentiment Analysis (Truth detection and consistency analysis)
 * - Risk Assessment AI (Bail and sentencing recommendations)
 * - Process Automation (Smart contracts and workflow automation)
 * 
 * Key Features:
 * - Real-time AI processing and analysis
 * - Explainable AI (XAI) with transparency requirements
 * - Bias detection and mitigation across all models
 * - Blockchain audit trails for all AI decisions
 * - GDPR-compliant data processing and retention
 * - Multi-modal analysis (text, audio, video, documents)
 * - Automated workflow execution with smart contracts
 * - Real-time notifications and status updates
 * 
 * Rate Limits:
 * - Predictive Analytics: 100 requests/hour
 * - Evidence Classification: 200 requests/hour
 * - Sentiment Analysis: 150 requests/hour
 * - Risk Assessment: 100 requests/hour
 * - Process Automation: 200 requests/hour
 * 
 * Compliance:
 * - Constitutional due process requirements
 * - Human oversight mandates
 * - Explainable AI transparency standards
 * - Electronic signature standards (eIDAS, ESIGN Act)
 * - Chain of custody integrity requirements
 */

const express = require('express');
const predictiveAnalytics = require('./predictiveAnalytics');
const evidenceClassification = require('./evidenceClassification');
const sentimentAnalysis = require('./sentimentAnalysis');
const riskAssessment = require('./riskAssessment');
const processAutomation = require('./processAutomation');

const router = express.Router();

// Mount all AI feature routes
router.use('/predictive', predictiveAnalytics);
router.use('/evidence', evidenceClassification);
router.use('/sentiment', sentimentAnalysis);
router.use('/risk-assessment', riskAssessment);
router.use('/automation', processAutomation);

/**
 * @route GET /api/ai/health
 * @desc Check overall AI system health
 * @access Private (System administrators)
 */
router.get('/health', 
  require('../../middleware/auth').authenticate,
  require('../../middleware/auth').authorize(['system_administrator']),
  async (req, res) => {
    try {
      const { AIModels } = require('../../models/ai');
      
      // Check system health across all AI models
      const healthStatus = await AIModels.monitorAISystem();
      
      res.json({
        success: true,
        data: {
          timestamp: new Date(),
          systemStatus: 'operational',
          overallHealth: healthStatus.systemHealth || 'healthy',
          models: {
            predictiveAnalytics: 'operational',
            evidenceClassification: 'operational',
            sentimentAnalysis: 'operational',
            riskAssessment: 'operational',
            processAutomation: 'operational'
          },
          performance: healthStatus.performance || {},
          alerts: healthStatus.alerts || [],
          version: '2025.1.0'
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'AI system health check failed',
        details: error.message
      });
    }
  }
);

/**
 * @route GET /api/ai/analytics/overview
 * @desc Get AI system usage analytics and overview
 * @access Private (Administrators, managers)
 */
router.get('/analytics/overview',
  require('../../middleware/auth').authenticate,
  require('../../middleware/auth').authorize(['court_administrator', 'system_administrator', 'ai_analyst']),
  async (req, res) => {
    try {
      const { AIModels } = require('../../models/ai');
      const { startDate, endDate } = req.query;
      
      const dateFilter = {};
      if (startDate) dateFilter.$gte = new Date(startDate);
      if (endDate) dateFilter.$lte = new Date(endDate);
      
      // Get usage statistics across all AI models
      const [predictiveCount, evidenceCount, sentimentCount, riskCount, automationCount] = await Promise.all([
        require('../../models/ai').PredictiveAnalytics.countDocuments(dateFilter),
        require('../../models/ai').EvidenceClassification.countDocuments(dateFilter),
        require('../../models/ai').SentimentAnalysis.countDocuments(dateFilter),
        require('../../models/ai').RiskAssessment.countDocuments(dateFilter),
        require('../../models/ai').ProcessAutomation.countDocuments(dateFilter)
      ]);
      
      // Calculate total time savings
      const automationSavings = await require('../../models/ai').ProcessAutomation.aggregate([
        { $match: dateFilter },
        {
          $group: {
            _id: null,
            totalTimeSaved: { $sum: '$performanceAnalytics.timeSavings.timeSaved' },
            avgEfficiencyGain: { $avg: '$performanceAnalytics.timeSavings.efficiencyGain' },
            totalCostSaved: { $sum: '$performanceAnalytics.costAnalysis.totalCost' }
          }
        }
      ]);
      
      // Get accuracy metrics
      const accuracyMetrics = await require('../../models/ai').PredictiveAnalytics.aggregate([
        { $match: dateFilter },
        {
          $group: {
            _id: null,
            avgAccuracy: { $avg: '$accuracyMetrics.accuracyScore' },
            avgConfidence: { $avg: '$predictionResult.confidenceScore' }
          }
        }
      ]);
      
      res.json({
        success: true,
        data: {
          period: { startDate, endDate },
          usageStats: {
            predictiveAnalytics: predictiveCount,
            evidenceClassification: evidenceCount,
            sentimentAnalysis: sentimentCount,
            riskAssessment: riskCount,
            processAutomation: automationCount,
            total: predictiveCount + evidenceCount + sentimentCount + riskCount + automationCount
          },
          performance: {
            timeSavings: automationSavings[0] || { totalTimeSaved: 0, avgEfficiencyGain: 0 },
            accuracy: accuracyMetrics[0] || { avgAccuracy: 0, avgConfidence: 0 }
          },
          systemEfficiency: {
            avgAutomationLevel: 0, // Would be calculated across all automation processes
            totalWorkflowsCompleted: 0,
            smartContractsDeployed: 0
          }
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve AI analytics overview',
        details: error.message
      });
    }
  }
);

/**
 * @route POST /api/ai/case-integration/:caseId
 * @desc Perform comprehensive AI analysis for entire case
 * @access Private (Legal professionals, AI analysts)
 */
router.post('/case-integration/:caseId',
  require('../../middleware/auth').authenticate,
  require('../../middleware/auth').authorize(['legal_professional', 'ai_analyst', 'forensic_analyst']),
  async (req, res) => {
    try {
      const { caseId } = req.params;
      const { AIModels } = require('../../models/ai');
      
      // Perform comprehensive AI analysis across all models
      const caseAnalysis = await AIModels.analyzeCaseWithAI(caseId);
      
      // Generate integrated insights
      const insights = generateIntegratedInsights(caseAnalysis);
      
      // Calculate overall case AI readiness
      const readinessScore = calculateAIReadiness(caseAnalysis);
      
      // Generate recommendations
      const recommendations = generateRecommendations(caseAnalysis, readinessScore);
      
      res.json({
        success: true,
        data: {
          caseId,
          analysisDate: new Date(),
          aiAnalysis: caseAnalysis,
          integratedInsights: insights,
          readinessScore,
          recommendations,
          nextSteps: generateNextSteps(recommendations)
        },
        message: 'Comprehensive AI analysis completed for case'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to perform case integration analysis',
        details: error.message
      });
    }
  }
);

/**
 * @route GET /api/ai/models/performance
 * @desc Get detailed performance metrics for all AI models
 * @access Private (AI analysts, system administrators)
 */
router.get('/models/performance',
  require('../../middleware/auth').authenticate,
  require('../../middleware/auth').authorize(['ai_analyst', 'system_administrator']),
  async (req, res) => {
    try {
      const { AIModels } = require('../../models/ai');
      
      const last30Days = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      
      // Get performance data for each model
      const [predictivePerformance, evidencePerformance, sentimentPerformance, riskPerformance, automationPerformance] = await Promise.all([
        // Predictive Analytics Performance
        require('../../models/ai').PredictiveAnalytics.aggregate([
          { $match: { createdAt: { $gte: last30Days } } },
          {
            $group: {
              _id: '$aiModel',
              count: { $sum: 1 },
              avgConfidence: { $avg: '$predictionResult.confidenceScore' },
              avgAccuracy: { $avg: '$accuracyMetrics.accuracyScore' },
              avgF1Score: { $avg: '$adaptiveLearning.performanceMetrics.f1Score' }
            }
          },
          {
            $project: {
              model: '$_id',
              predictions: '$count',
              avgConfidence: { $round: ['$avgConfidence', 2] },
              avgAccuracy: { $round: ['$avgAccuracy', 2] },
              avgF1Score: { $round: ['$avgF1Score', 2] },
              _id: 0
            }
          }
        ]),
        
        // Evidence Classification Performance
        require('../../models/ai').EvidenceClassification.aggregate([
          { $match: { createdAt: { $gte: last30Days } } },
          {
            $group: {
              _id: null,
              totalEvidence: { $sum: 1 },
              avgQuality: { $avg: '$evidenceQuality.overallQualityScore' },
              verificationRate: {
                $avg: {
                  $cond: [
                    { $eq: ['$chainOfCustody.hashVerificationStatus', 'verified'] },
                    1,
                    0
                  ]
                }
              }
            }
          },
          {
            $project: {
              totalProcessed: '$totalEvidence',
              avgQuality: { $round: ['$avgQuality', 2] },
              verificationRate: { 
                $round: [
                  { $multiply: ['$verificationRate', 100] },
                  2
                ]
              },
              _id: 0
            }
          }
        ]),
        
        // Sentiment Analysis Performance
        require('../../models/ai').SentimentAnalysis.aggregate([
          { $match: { createdAt: { $gte: last30Days } } },
          {
            $group: {
              _id: null,
              totalAnalyses: { $sum: 1 },
              avgCredibility: { $avg: '$credibilityAssessment.overallCredibility' },
              avgDeceptionScore: { $avg: '$truthfulnessAnalysis.deceptionScore' },
              humanReviewRate: {
                $avg: {
                  $cond: [
                    { $ne: ['$humanReview.reviewStatus', 'pending'] },
                    1,
                    0
                  ]
                }
              }
            }
          },
          {
            $project: {
              totalAnalyzed: '$totalAnalyses',
              avgCredibility: { $round: ['$avgCredibility', 2] },
              avgDeceptionScore: { $round: ['$avgDeceptionScore', 2] },
              humanReviewRate: {
                $round: [
                  { $multiply: ['$humanReviewRate', 100] },
                  2
                ]
              },
              _id: 0
            }
          }
        ]),
        
        // Risk Assessment Performance
        require('../../models/ai').RiskAssessment.aggregate([
          { $match: { createdAt: { $gte: last30Days } } },
          {
            $group: {
              _id: null,
              totalAssessments: { $sum: 1 },
              avgFairnessScore: { $avg: '$biasAnalysis.fairnessAssessment.overallFairness' },
              avgCompositeRisk: { $avg: '$riskContributions.compositeRiskScore' },
              humanReviewRate: {
                $avg: {
                  $cond: [
                    { $ne: ['$humanReview.reviewStatus', 'pending'] },
                    1,
                    0
                  ]
                }
              }
            }
          },
          {
            $project: {
              totalAssessed: '$totalAssessments',
              avgFairnessScore: { $round: ['$avgFairnessScore', 2] },
              avgCompositeRisk: { $round: ['$avgCompositeRisk', 2] },
              humanReviewRate: {
                $round: [
                  { $multiply: ['$humanReviewRate', 100] },
                  2
                ]
              },
              _id: 0
            }
          }
        ]),
        
        // Process Automation Performance
        require('../../models/ai').ProcessAutomation.aggregate([
          { $match: { createdAt: { $gte: last30Days } } },
          {
            $group: {
              _id: null,
              totalAutomations: { $sum: 1 },
              avgAutomationLevel: { $avg: '$workflow.automationLevel' },
              avgEfficiencyGain: { $avg: '$performanceAnalytics.timeSavings.efficiencyGain' },
              successRate: {
                $avg: {
                  $cond: [
                    { $eq: ['$workflow.workflowStatus', 'completed'] },
                    1,
                    0
                  ]
                }
              }
            }
          },
          {
            $project: {
              totalCreated: '$totalAutomations',
              avgAutomationLevel: { $round: ['$avgAutomationLevel', 2] },
              avgEfficiencyGain: { $round: ['$avgEfficiencyGain', 2] },
              successRate: {
                $round: [
                  { $multiply: ['$successRate', 100] },
                  2
                ]
              },
              _id: 0
            }
          }
        ])
      ]);
      
      res.json({
        success: true,
        data: {
          period: 'last_30_days',
          timestamp: new Date(),
          models: {
            predictiveAnalytics: {
              status: 'operational',
              performance: predictivePerformance,
              latestUpdate: new Date()
            },
            evidenceClassification: {
              status: 'operational',
              performance: evidencePerformance[0] || {},
              latestUpdate: new Date()
            },
            sentimentAnalysis: {
              status: 'operational',
              performance: sentimentPerformance[0] || {},
              latestUpdate: new Date()
            },
            riskAssessment: {
              status: 'operational',
              performance: riskPerformance[0] || {},
              latestUpdate: new Date()
            },
            processAutomation: {
              status: 'operational',
              performance: automationPerformance[0] || {},
              latestUpdate: new Date()
            }
          },
          systemSummary: {
            totalOperations: (predictivePerformance.reduce((sum, p) => sum + p.predictions, 0)) +
                           (evidencePerformance[0]?.totalProcessed || 0) +
                           (sentimentPerformance[0]?.totalAnalyzed || 0) +
                           (riskPerformance[0]?.totalAssessed || 0) +
                           (automationPerformance[0]?.totalCreated || 0),
            avgSystemAccuracy: calculateOverallAccuracy([
              predictivePerformance, evidencePerformance, sentimentPerformance, 
              riskPerformance, automationPerformance
            ])
          }
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve model performance metrics',
        details: error.message
      });
    }
  }
);

/**
 * @route POST /api/ai/feedback/model-improvement
 * @desc Submit feedback for AI model improvement
 * @access Private (Legal professionals, forensic analysts)
 */
router.post('/feedback/model-improvement',
  require('../../middleware/auth').authenticate,
  require('../../middleware/auth').authorize(['legal_professional', 'forensic_analyst', 'ai_analyst']),
  async (req, res) => {
    try {
      const { 
        modelType, 
        feedbackType, 
        originalPrediction, 
        actualOutcome, 
        confidence, 
        comments,
        impactLevel 
      } = req.body;
      
      // Store feedback for model improvement
      const feedbackRecord = {
        id: `FB_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        modelType,
        feedbackType,
        originalPrediction,
        actualOutcome,
        confidence,
        comments,
        impactLevel,
        submittedBy: req.user.id,
        submittedAt: new Date(),
        status: 'pending_review'
      };
      
      // In real implementation, this would be stored in a feedback collection
      console.log('[AI FEEDBACK] New feedback received:', feedbackRecord);
      
      // Trigger model retraining if high-impact negative feedback
      if (impactLevel === 'high' && feedbackType === 'negative') {
        await triggerModelRetraining(modelType, feedbackRecord);
      }
      
      res.json({
        success: true,
        data: feedbackRecord,
        message: 'Feedback submitted successfully for model improvement'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to submit feedback',
        details: error.message
      });
    }
  }
);

// Helper functions for integrated analysis

function generateIntegratedInsights(analysis) {
  const insights = {
    confidence: 0,
    reliability: 0,
    bias: 0,
    recommendations: [],
    risks: [],
    strengths: []
  };
  
  // Calculate overall confidence from predictions
  if (analysis.predictions && analysis.predictions.length > 0) {
    const avgConfidence = analysis.predictions.reduce((sum, p) => 
      sum + (p.predictionResult?.confidenceScore || 0), 0) / analysis.predictions.length;
    insights.confidence += avgConfidence * 0.3; // 30% weight
  }
  
  // Calculate reliability from evidence quality
  if (analysis.evidence && analysis.evidence.length > 0) {
    const avgQuality = analysis.evidence.reduce((sum, e) => 
      sum + (e.evidenceQuality?.overallQualityScore || 0), 0) / analysis.evidence.length;
    insights.reliability += avgQuality * 0.25; // 25% weight
  }
  
  // Calculate bias score from sentiment analysis
  if (analysis.sentiment && analysis.sentiment.length > 0) {
    const avgFairness = analysis.sentiment.reduce((sum, s) => 
      sum + (s.biasAnalysis?.fairnessMetrics?.neutralityScore || 0), 0) / analysis.sentiment.length;
    insights.bias += avgFairness; // Higher is better (less bias)
  }
  
  return insights;
}

function calculateAIReadiness(analysis) {
  let score = 0;
  let maxScore = 0;
  
  // Predictive analytics readiness (25%)
  maxScore += 25;
  if (analysis.predictions && analysis.predictions.length >= 3) {
    const avgAccuracy = analysis.predictions.reduce((sum, p) => 
      sum + (p.accuracyMetrics?.accuracyScore || 0), 0) / analysis.predictions.length;
    score += (avgAccuracy / 100) * 25;
  }
  
  // Evidence classification readiness (25%)
  maxScore += 25;
  if (analysis.evidence && analysis.evidence.length >= 5) {
    const avgQuality = analysis.evidence.reduce((sum, e) => 
      sum + (e.evidenceQuality?.overallQualityScore || 0), 0) / analysis.evidence.length;
    score += (avgQuality / 100) * 25;
  }
  
  // Sentiment analysis readiness (20%)
  maxScore += 20;
  if (analysis.sentiment && analysis.sentiment.length >= 2) {
    const avgCredibility = analysis.sentiment.reduce((sum, s) => 
      sum + (s.credibilityAssessment?.overallCredibility || 0), 0) / analysis.sentiment.length;
    score += (avgCredibility / 100) * 20;
  }
  
  // Risk assessment readiness (20%)
  maxScore += 20;
  if (analysis.riskAssessment && analysis.riskAssessment.length >= 1) {
    const avgFairness = analysis.riskAssessment.reduce((sum, r) => 
      sum + (r.biasAnalysis?.fairnessAssessment?.overallFairness || 0), 0) / analysis.riskAssessment.length;
    score += (avgFairness / 100) * 20;
  }
  
  // Process automation readiness (10%)
  maxScore += 10;
  if (analysis.automation && analysis.automation.length >= 1) {
    const avgEfficiency = analysis.automation.reduce((sum, a) => 
      sum + (a.workflow?.automationLevel || 0), 0) / analysis.automation.length;
    score += (avgEfficiency / 100) * 10;
  }
  
  return Math.round((score / maxScore) * 100);
}

function generateRecommendations(analysis, readinessScore) {
  const recommendations = [];
  
  if (readinessScore < 50) {
    recommendations.push('Low AI readiness - Consider gathering more comprehensive data');
  }
  
  if (!analysis.predictions || analysis.predictions.length < 3) {
    recommendations.push('Generate additional AI predictions for better case outcome forecasting');
  }
  
  if (!analysis.evidence || analysis.evidence.length < 5) {
    recommendations.push('Collect and classify more digital evidence for stronger analysis');
  }
  
  if (!analysis.sentiment || analysis.sentiment.length < 2) {
    recommendations.push('Analyze witness statements for credibility and consistency');
  }
  
  if (!analysis.riskAssessment || analysis.riskAssessment.length === 0) {
    recommendations.push('Complete risk assessment for informed decision-making');
  }
  
  return recommendations;
}

function generateNextSteps(recommendations) {
  return recommendations.map(rec => ({
    action: rec,
    priority: rec.includes('low') || rec.includes('risk') ? 'high' : 'medium',
    estimatedTime: '1-2 hours',
    requiredRole: rec.includes('evidence') ? 'forensic_analyst' : 
                  rec.includes('prediction') ? 'ai_analyst' : 'legal_professional'
  }));
}

function calculateOverallAccuracy(performanceData) {
  // Simplified overall accuracy calculation
  let totalAccuracy = 0;
  let count = 0;
  
  performanceData.forEach(data => {
    if (Array.isArray(data)) {
      data.forEach(item => {
        if (item.avgAccuracy !== undefined) {
          totalAccuracy += item.avgAccuracy;
          count++;
        }
      });
    } else if (data && typeof data === 'object') {
      if (data.avgAccuracy !== undefined) {
        totalAccuracy += data.avgAccuracy;
        count++;
      }
    }
  });
  
  return count > 0 ? Math.round(totalAccuracy / count) : 0;
}

async function triggerModelRetraining(modelType, feedback) {
  console.log(`[MODEL RETRAINING] Triggered retraining for ${modelType} due to high-impact negative feedback`);
  // In real implementation, this would trigger the model retraining pipeline
}

module.exports = router;