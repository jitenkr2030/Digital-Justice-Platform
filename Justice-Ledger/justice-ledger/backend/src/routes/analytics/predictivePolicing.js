const express = require('express');
const {
  PredictiveModel,
  PatrolRecommendation,
  ResourceOptimization
} = require('../models/PredictivePolicing');

const router = express.Router();

// GET /api/analytics/predictive-models - Get predictive models
router.get('/predictive-models', async (req, res) => {
  try {
    const { 
      modelType,
      algorithm,
      deploymentStatus = 'deployment',
      limit = 20,
      skip = 0 
    } = req.query;

    const query = {};
    if (modelType) query.modelType = modelType;
    if (algorithm) query.algorithm = algorithm;
    if (deploymentStatus) query.deploymentStatus = deploymentStatus;

    const models = await PredictiveModel
      .find(query)
      .sort({ lastTrained: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await PredictiveModel.countDocuments(query);

    res.json({
      success: true,
      data: models,
      pagination: {
        total,
        limit: parseInt(limit),
        skip: parseInt(skip),
        pages: Math.ceil(total / parseLimit))
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/analytics/predictive-models - Create new predictive model
router.post('/predictive-models', async (req, res) => {
  try {
    const {
      modelName,
      modelType,
      algorithm,
      version,
      trainingData,
      hyperparameters = {},
      retrainingSchedule
    } = req.body;

    const modelId = `MODEL_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const model = new PredictiveModel({
      modelId,
      modelName,
      modelType,
      algorithm,
      version,
      trainingData,
      hyperparameters,
      retrainingSchedule,
      deploymentStatus: 'training'
    });

    await model.save();

    res.status(201).json({
      success: true,
      data: model
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/analytics/predictive-models/:modelId/performance - Update model performance
router.put('/predictive-models/:modelId/performance', async (req, res) => {
  try {
    const {
      performance,
      validation,
      lastTrained = new Date(),
      deploymentStatus
    } = req.body;

    const model = await PredictiveModel.findOneAndUpdate(
      { modelId: req.params.modelId },
      {
        performance,
        validation,
        lastTrained,
        deploymentStatus
      },
      { new: true, runValidators: true }
    );

    if (!model) {
      return res.status(404).json({
        success: false,
        error: 'Model not found'
      });
    }

    res.json({
      success: true,
      data: model
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/patrol-recommendations - Get patrol recommendations
router.get('/patrol-recommendations', async (req, res) => {
  try {
    const { 
      priority,
      status = 'generated',
      recommendationType,
      limit = 50,
      skip = 0 
    } = req.query;

    const query = {};
    if (priority) query.priority = priority;
    if (status) query.status = status;
    if (recommendationType) query.recommendationType = recommendationType;

    const recommendations = await PatrolRecommendation
      .find(query)
      .populate('analyst', 'username email')
      .populate('approval.approvedBy', 'username email')
      .populate('implementation.assignedOfficers.officerId', 'username email')
      .sort({ recommendedTime: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await PatrolRecommendation.countDocuments(query);

    res.json({
      success: true,
      data: recommendations,
      pagination: {
        total,
        limit: parseInt(limit),
        skip: parseInt(skip),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/analytics/patrol-recommendations - Generate patrol recommendation
router.post('/patrol-recommendations', async (req, res) => {
  try {
    const {
      modelId,
      recommendationType,
      priority,
      geographicArea,
      timeParameters,
      prediction,
      recommendations,
      realTimeFactors = {},
      implementation = {}
    } = req.body;

    // Validate model exists
    const model = await PredictiveModel.findOne({ modelId });
    if (!model) {
      return res.status(404).json({
        success: false,
        error: 'Predictive model not found'
      });
    }

    const recommendationId = `REC_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const recommendation = new PatrolRecommendation({
      recommendationId,
      modelId,
      recommendationType,
      priority,
      geographicArea,
      timeParameters,
      prediction,
      recommendations,
      realTimeFactors,
      implementation,
      analyst: req.user.id,
      status: 'generated'
    });

    await recommendation.save();

    // Auto-approve if confidence is high and priority is low
    if (prediction.confidence > 0.8 && priority === 'low') {
      recommendation.status = 'approved';
      recommendation.approval = {
        approvedBy: req.user.id,
        approvedAt: new Date(),
        comments: 'Auto-approved based on high confidence score'
      };
      await recommendation.save();
    }

    res.status(201).json({
      success: true,
      data: recommendation
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/analytics/patrol-recommendations/:recommendationId/approve - Approve recommendation
router.post('/patrol-recommendations/:recommendationId/approve', async (req, res) => {
  try {
    const { comments = '' } = req.body;

    const recommendation = await PatrolRecommendation.findOneAndUpdate(
      { recommendationId: req.params.recommendationId },
      {
        status: 'approved',
        approval: {
          approvedBy: req.user.id,
          approvedAt: new Date(),
          comments
        }
      },
      { new: true }
    ).populate('analyst', 'username email');

    if (!recommendation) {
      return res.status(404).json({
        success: false,
        error: 'Recommendation not found'
      });
    }

    res.json({
      success: true,
      data: recommendation,
      message: 'Recommendation approved successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/analytics/patrol-recommendations/:recommendationId/deploy - Deploy recommendation
router.post('/patrol-recommendations/:recommendationId/deploy', async (req, res) => {
  try {
    const { assignedOfficers = [], supervisors = [] } = req.body;

    const recommendation = await PatrolRecommendation.findOneAndUpdate(
      { recommendationId: req.params.recommendationId },
      {
        status: 'deployed',
        implementation: {
          ...req.body,
          assignedOfficers,
          supervisors
        },
        feedback: {
          deployed: new Date()
        }
      },
      { new: true }
    ).populate('implementation.assignedOfficers.officerId', 'username email');

    if (!recommendation) {
      return res.status(404).json({
        success: false,
        error: 'Recommendation not found'
      });
    }

    res.json({
      success: true,
      data: recommendation,
      message: 'Recommendation deployed successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/resource-optimization - Get resource optimization plans
router.get('/resource-optimization', async (req, res) => {
  try {
    const { 
      type,
      status,
      department,
      limit = 20,
      skip = 0 
    } = req.query;

    const query = {};
    if (type) query.type = type;
    if (status) query.status = status;
    if (department) query.scope = { department };

    const optimizations = await ResourceOptimization
      .find(query)
      .populate('approval.approvedBy', 'username email')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await ResourceOptimization.countDocuments(query);

    res.json({
      success: true,
      data: optimizations,
      pagination: {
        total,
        limit: parseInt(limit),
        skip: parseInt(skip),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/analytics/resource-optimization - Create resource optimization
router.post('/resource-optimization', async (req, res) => {
  try {
    const {
      type,
      scope,
      timeFrame,
      resources,
      workload,
      optimization
    } = req.body;

    const optimizationId = `OPT_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const optimizationPlan = new ResourceOptimization({
      optimizationId,
      type,
      scope,
      timeFrame,
      resources,
      workload,
      optimization
    });

    await optimizationPlan.save();

    // Run optimization algorithm (simulated)
    const solution = await runOptimizationAlgorithm(optimizationPlan);
    
    optimizationPlan.solution = solution;
    await optimizationPlan.save();

    res.status(201).json({
      success: true,
      data: optimizationPlan
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/analytics/resource-optimization/:optimizationId/approve - Approve optimization plan
router.post('/resource-optimization/:optimizationId/approve', async (req, res) => {
  try {
    const { status = 'approved', modifications = '' } = req.body;

    const optimization = await ResourceOptimization.findOneAndUpdate(
      { optimizationId: req.params.optimizationId },
      {
        approval: {
          status,
          approvedBy: req.user.id,
          approvedAt: new Date(),
          modifications
        }
      },
      { new: true }
    );

    if (!optimization) {
      return res.status(404).json({
        success: false,
        error: 'Optimization plan not found'
      });
    }

    res.json({
      success: true,
      data: optimization,
      message: 'Optimization plan approved successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/predictions/active - Get active predictions
router.get('/predictions/active', async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    // Get active recommendations
    const activeRecommendations = await PatrolRecommendation
      .find({ 
        status: { $in: ['approved', 'deployed'] },
        'timeParameters.validUntil': { $gte: new Date() }
      })
      .select('recommendationId recommendationType priority prediction geographicArea')
      .sort({ priority: -1, 'prediction.confidence': -1 })
      .limit(parseInt(limit));

    // Get recent optimization plans
    const recentOptimizations = await ResourceOptimization
      .find({ 
        'approval.status': 'approved',
        'implementation.startDate': { $gte: new Date() }
      })
      .select('optimizationId type scope solution')
      .sort({ 'solution.metrics.efficiency': -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: {
        activeRecommendations,
        activeOptimizations: recentOptimizations
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/effectiveness - Get prediction effectiveness metrics
router.get('/effectiveness', async (req, res) => {
  try {
    const { timeRange = '30d' } = req.query;

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - parseInt(timeRange.replace('d', '')));

    // Get completed recommendations with feedback
    const completedRecommendations = await PatrolRecommendation.find({
      status: 'completed',
      'feedback.completed': { $gte: startDate, $lte: endDate }
    }).select('prediction recommendations feedback effectiveness');

    // Calculate effectiveness metrics
    const effectiveness = {
      totalCompleted: completedRecommendations.length,
      averageEffectiveness: {
        crimeReduction: 0,
        responseTime: 0,
        coverageEfficiency: 0,
        satisfaction: 0
      },
      successRate: 0,
      factors: {}
    };

    if (completedRecommendations.length > 0) {
      let totalCrimeReduction = 0;
      let totalResponseTime = 0;
      let totalCoverage = 0;
      let totalSatisfaction = 0;
      let successful = 0;

      completedRecommendations.forEach(rec => {
        if (rec.feedback.effectiveness) {
          const eff = rec.feedback.effectiveness;
          totalCrimeReduction += eff.crimeReduction || 0;
          totalResponseTime += eff.responseTime || 0;
          totalCoverage += eff.coverageEfficiency || 0;
          totalSatisfaction += eff.citizenSatisfaction || 0;
        }

        if ((rec.effectiveness?.predictedDeterrence || 0) > 0) {
          successful++;
        }
      });

      effectiveness.averageEffectiveness.crimeReduction = totalCrimeReduction / completedRecommendations.length;
      effectiveness.averageEffectiveness.responseTime = totalResponseTime / completedRecommendations.length;
      effectiveness.averageEffectiveness.coverageEfficiency = totalCoverage / completedRecommendations.length;
      effectiveness.averageEffectiveness.satisfaction = totalSatisfaction / completedRecommendations.length;
      effectiveness.successRate = (successful / completedRecommendations.length) * 100;
    }

    res.json({
      success: true,
      data: effectiveness
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Helper function to run optimization algorithm
async function runOptimizationAlgorithm(optimizationPlan) {
  // This would implement actual optimization algorithms
  // For now, returning a simulated solution
  
  const { resources, workload, optimization } = optimizationPlan;
  
  // Simulate greedy algorithm for resource allocation
  const assignments = [];
  const schedule = [];
  let totalCost = 0;
  let efficiency = 0;

  // Generate mock assignments
  if (resources.personnel?.available) {
    resources.personnel.available.forEach(staff => {
      if (workload.currentCases?.length > 0) {
        const case_ = workload.currentCases[Math.floor(Math.random() * workload.currentCases.length)];
        assignments.push({
          resourceId: staff.staffId.toString(),
          resourceType: 'personnel',
          assignedTask: case_.caseId,
          timeSlot: {
            start: new Date(),
            end: new Date(Date.now() + case_.estimatedHours * 60 * 60 * 1000)
          },
          location: [0, 0], // Mock coordinates
          score: Math.random() * 100
        });
      }
    });
  }

  totalCost = assignments.length * 100; // Mock cost calculation
  efficiency = Math.random() * 100; // Mock efficiency

  return {
    assignments,
    schedule,
    metrics: {
      totalCost,
      efficiency,
      coverage: Math.random() * 100,
      satisfaction: Math.random() * 100
    }
  };
}

module.exports = router;