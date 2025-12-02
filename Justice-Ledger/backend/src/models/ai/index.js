/**
 * Advanced AI & Automation - Models Index
 * Export all AI and automation models for JusticeLedger OS
 * 
 * This module consolidates all AI-related database models for:
 * - Predictive Analytics (Case outcome prediction)
 * - Evidence Classification (ML-powered categorization)
 * - Sentiment Analysis (Truth detection and consistency analysis)
 * - Risk Assessment AI (Bail and sentencing recommendations)
 * - Process Automation (Smart contracts and workflow automation)
 * 
 * Each model is designed with:
 * - 2025 AI standards compliance
 * - GDPR data protection
 * - Explainable AI (XAI) requirements
 * - Bias detection and mitigation
 * - Blockchain audit trails
 * - Real-time processing capabilities
 */

const PredictiveAnalytics = require('./PredictiveAnalytics');
const EvidenceClassification = require('./EvidenceClassification');
const SentimentAnalysis = require('./SentimentAnalysis');
const RiskAssessment = require('./RiskAssessment');
const ProcessAutomation = require('./ProcessAutomation');

// Model aggregation for bulk operations
const AIModels = {
  PredictiveAnalytics,
  EvidenceClassification,
  SentimentAnalysis,
  RiskAssessment,
  ProcessAutomation
};

// Export all models
module.exports = {
  ...AIModels,
  
  // Model aggregation utilities
  getAllModels: () => AIModels,
  
  // Bulk operation helpers
  bulkPredictiveAnalytics: PredictiveAnalytics.createBatchPrediction,
  bulkEvidenceClassification: EvidenceClassification.processBatchEvidence,
  bulkSentimentAnalysis: SentimentAnalysis.batchAnalyzeSentiment,
  bulkRiskAssessment: RiskAssessment.batchAssessRisk,
  bulkProcessAutomation: ProcessAutomation.setupBatchAutomation,
  
  // Cross-model analysis functions
  analyzeCaseWithAI: async function(caseId) {
    const results = {
      caseId,
      predictions: [],
      evidence: [],
      sentiment: [],
      riskAssessment: [],
      automation: [],
      summary: {}
    };
    
    try {
      // Get predictive analytics
      results.predictions = await PredictiveAnalytics.find({ caseId })
        .sort({ createdAt: -1 })
        .limit(10);
      
      // Get evidence classifications
      results.evidence = await EvidenceClassification.find({ caseId })
        .sort({ createdAt: -1 })
        .limit(20);
      
      // Get sentiment analysis
      results.sentiment = await SentimentAnalysis.find({ caseId })
        .sort({ createdAt: -1 })
        .limit(15);
      
      // Get risk assessments
      results.riskAssessment = await RiskAssessment.find({ caseId })
        .sort({ createdAt: -1 })
        .limit(5);
      
      // Get automation processes
      results.automation = await ProcessAutomation.find({ caseId })
        .sort({ createdAt: -1 })
        .limit(10);
      
      // Generate summary
      results.summary = this.generateAISummary(results);
      
      return results;
    } catch (error) {
      console.error('Error in cross-model AI analysis:', error);
      throw error;
    }
  },
  
  generateAISummary: function(results) {
    const summary = {
      predictionCount: results.predictions.length,
      evidenceCount: results.evidence.length,
      sentimentCount: results.sentiment.length,
      riskAssessmentCount: results.riskAssessment.length,
      automationCount: results.automation.length,
      overallReliability: 0,
      keyInsights: [],
      recommendations: []
    };
    
    // Calculate average prediction accuracy
    if (results.predictions.length > 0) {
      const avgAccuracy = results.predictions.reduce((sum, p) => {
        return sum + (p.accuracyMetrics?.accuracyScore || 0);
      }, 0) / results.predictions.length;
      summary.overallReliability += avgAccuracy * 0.3; // 30% weight
    }
    
    // Calculate average evidence quality
    if (results.evidence.length > 0) {
      const avgQuality = results.evidence.reduce((sum, e) => {
        return sum + (e.evidenceQuality?.overallQualityScore || 0);
      }, 0) / results.evidence.length;
      summary.overallReliability += avgQuality * 0.25; // 25% weight
    }
    
    // Calculate average credibility from sentiment
    if (results.sentiment.length > 0) {
      const avgCredibility = results.sentiment.reduce((sum, s) => {
        return sum + (s.credibilityAssessment?.overallCredibility || 0);
      }, 0) / results.sentiment.length;
      summary.overallReliability += avgCredibility * 0.25; // 25% weight
    }
    
    // Calculate risk assessment reliability
    if (results.riskAssessment.length > 0) {
      const avgReliability = results.riskAssessment.reduce((sum, r) => {
        return sum + (r.biasAnalysis?.fairnessAssessment?.overallFairness || 0);
      }, 0) / results.riskAssessment.length;
      summary.overallReliability += avgReliability * 0.2; // 20% weight
    }
    
    // Generate key insights
    if (summary.predictionCount > 0) {
      summary.keyInsights.push('AI predictions available for case analysis');
    }
    if (summary.evidenceCount > 0) {
      summary.keyInsights.push('Digital evidence has been classified and analyzed');
    }
    if (summary.sentimentCount > 0) {
      summary.keyInsights.push('Witness statements have been analyzed for consistency');
    }
    if (summary.riskAssessmentCount > 0) {
      summary.keyInsights.push('Risk assessments have been completed');
    }
    if (summary.automationCount > 0) {
      summary.keyInsights.push('Automated processes are running for this case');
    }
    
    // Generate recommendations
    if (summary.predictionCount < 3) {
      summary.recommendations.push('Consider running additional AI predictions for better outcome forecasting');
    }
    if (summary.evidenceCount < 5) {
      summary.recommendations.push('Gather more digital evidence for comprehensive analysis');
    }
    if (summary.sentimentCount < 2) {
      summary.recommendations.push('Analyze witness statements for consistency and credibility');
    }
    if (summary.overallReliability < 70) {
      summary.recommendations.push('Overall AI reliability is low - consider human review and additional analysis');
    }
    
    return summary;
  },
  
  // Real-time AI monitoring
  monitorAISystem: async function() {
    const monitoring = {
      timestamp: new Date(),
      systemHealth: {},
      performance: {},
      alerts: []
    };
    
    try {
      // Check model performance
      const recentPredictions = await PredictiveAnalytics.find({
        createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Last 24 hours
      });
      
      monitoring.performance.predictions = {
        count: recentPredictions.length,
        avgConfidence: recentPredictions.reduce((sum, p) => 
          sum + (p.predictionResult?.confidenceScore || 0), 0) / recentPredictions.length || 0,
        avgAccuracy: recentPredictions.reduce((sum, p) => 
          sum + (p.accuracyMetrics?.accuracyScore || 0), 0) / recentPredictions.length || 0
      };
      
      // Check evidence processing
      const recentEvidence = await EvidenceClassification.find({
        createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
      });
      
      monitoring.performance.evidence = {
        count: recentEvidence.length,
        avgQuality: recentEvidence.reduce((sum, e) => 
          sum + (e.evidenceQuality?.overallQualityScore || 0), 0) / recentEvidence.length || 0,
        verificationRate: recentEvidence.filter(e => 
          e.chainOfCustody?.hashVerificationStatus === 'verified').length / recentEvidence.length * 100 || 0
      };
      
      // Check sentiment analysis
      const recentSentiment = await SentimentAnalysis.find({
        createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
      });
      
      monitoring.performance.sentiment = {
        count: recentSentiment.length,
        avgCredibility: recentSentiment.reduce((sum, s) => 
          sum + (s.credibilityAssessment?.overallCredibility || 0), 0) / recentSentiment.length || 0,
        reviewRate: recentSentiment.filter(s => 
          s.humanReview?.reviewStatus === 'approved').length / recentSentiment.length * 100 || 0
      };
      
      // Generate alerts
      if (monitoring.performance.predictions.avgAccuracy < 70) {
        monitoring.alerts.push({
          type: 'low_accuracy',
          message: 'AI prediction accuracy is below acceptable threshold',
          severity: 'high'
        });
      }
      
      if (monitoring.performance.evidence.verificationRate < 95) {
        monitoring.alerts.push({
          type: 'evidence_integrity',
          message: 'Evidence chain of custody verification rate is low',
          severity: 'medium'
        });
      }
      
      if (monitoring.performance.sentiment.reviewRate < 80) {
        monitoring.alerts.push({
          type: 'human_review',
          message: 'Low rate of human review for sentiment analysis',
          severity: 'medium'
        });
      }
      
      return monitoring;
    } catch (error) {
      console.error('Error in AI system monitoring:', error);
      monitoring.alerts.push({
        type: 'system_error',
        message: 'Error occurred during AI system monitoring',
        severity: 'critical'
      });
      return monitoring;
    }
  }
};