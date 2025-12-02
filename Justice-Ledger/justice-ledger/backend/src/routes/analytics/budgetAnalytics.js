const express = require('express');
const {
  Budget,
  ExpenseTracking,
  CostAnalysis,
  RevenueTracking
} = require('../models/BudgetAnalytics');

const router = express.Router();

// GET /api/analytics/budget - Get budgets
router.get('/budget', async (req, res) => {
  try {
    const { 
      fiscalYear,
      department,
      budgetType,
      status = 'active',
      limit = 20,
      skip = 0 
    } = req.query;

    const query = {};
    if (fiscalYear) query.fiscalYear = fiscalYear;
    if (department) query.department = department;
    if (budgetType) query.budgetType = budgetType;
    if (status) query.status = status;

    const budgets = await Budget
      .find(query)
      .populate('approvals.approver', 'username email')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await Budget.countDocuments(query);

    res.json({
      success: true,
      data: budgets,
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

// POST /api/analytics/budget - Create budget
router.post('/budget', async (req, res) => {
  try {
    const {
      fiscalYear,
      department,
      budgetType,
      amount,
      categories = [],
      timeline,
      justification,
      controls = {}
    } = req.body;

    const budgetId = `BUDGET_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const budget = new Budget({
      budgetId,
      fiscalYear,
      department,
      budgetType,
      amount,
      categories,
      timeline,
      justification,
      controls,
      status: 'draft'
    });

    await budget.save();

    res.status(201).json({
      success: true,
      data: budget
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/analytics/budget/:budgetId/approve - Approve budget
router.put('/budget/:budgetId/approve', async (req, res) => {
  try {
    const { level, comments = '' } = req.body;

    const budget = await Budget.findOne({ budgetId: req.params.budgetId });
    
    if (!budget) {
      return res.status(404).json({
        success: false,
        error: 'Budget not found'
      });
    }

    // Add approval
    budget.approvals.push({
      level,
      approver: req.user.id,
      status: 'approved',
      comments,
      timestamp: new Date()
    });

    // Update status based on approval level
    if (level === 'final') {
      budget.status = 'active';
    } else {
      budget.status = 'proposed';
    }

    await budget.save();

    res.json({
      success: true,
      data: budget,
      message: 'Budget approved successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/expenses - Get expenses
router.get('/expenses', async (req, res) => {
  try {
    const { 
      budgetId,
      category,
      startDate,
      endDate,
      paymentStatus,
      limit = 50,
      skip = 0 
    } = req.query;

    const query = {};
    if (budgetId) query.budgetId = budgetId;
    if (category) query.category = category;
    if (paymentStatus) query['payment.status'] = paymentStatus;
    
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const expenses = await ExpenseTracking
      .find(query)
      .populate('approvals.approver', 'username email')
      .populate('payment.collectedBy', 'username email')
      .sort({ date: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await ExpenseTracking.countDocuments(query);

    // Calculate summary
    const summary = await ExpenseTracking.aggregate([
      { $match: query },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: '$amount' },
          totalCount: { $sum: 1 },
          avgAmount: { $avg: '$amount' }
        }
      }
    ]);

    res.json({
      success: true,
      data: expenses,
      summary: summary[0] || { totalAmount: 0, totalCount: 0, avgAmount: 0 },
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

// POST /api/analytics/expenses - Create expense record
router.post('/expenses', async (req, res) => {
  try {
    const {
      budgetId,
      category,
      subcategory,
      description,
      amount,
      vendor,
      payment = {},
      approvals = []
    } = req.body;

    const expenseId = `EXPENSE_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const expense = new ExpenseTracking({
      expenseId,
      budgetId,
      category,
      subcategory,
      description,
      amount,
      vendor,
      payment,
      approvals
    });

    await expense.save();

    // Update budget spent amount
    const budget = await Budget.findOne({ budgetId });
    if (budget) {
      budget.amount.spent += amount;
      budget.amount.available = budget.amount.allocated - budget.amount.spent - budget.amount.committed;
      await budget.save();
    }

    res.status(201).json({
      success: true,
      data: expense
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/analytics/expenses/:expenseId/approve - Approve expense
router.post('/expenses/:expenseId/approve', async (req, res) => {
  try {
    const { level, comments = '', status = 'approved' } = req.body;

    const expense = await ExpenseTracking.findOne({ expenseId: req.params.expenseId });
    
    if (!expense) {
      return res.status(404).json({
        success: false,
        error: 'Expense not found'
      });
    }

    expense.approvals.push({
      approver: req.user.id,
      level,
      status,
      comments,
      timestamp: new Date()
    });

    expense.payment.status = status === 'approved' ? 'approved' : 'rejected';
    await expense.save();

    res.json({
      success: true,
      data: expense,
      message: 'Expense processed successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/cost-analysis - Get cost analysis
router.get('/cost-analysis', async (req, res) => {
  try {
    const { 
      analysisType,
      scope,
      startDate,
      endDate,
      limit = 20,
      skip = 0 
    } = req.query;

    const query = {};
    if (analysisType) query.analysisType = analysisType;
    if (scope) query.scope = scope;
    
    if (startDate || endDate) {
      query['scope.timePeriod'] = {};
      if (startDate) query['scope.timePeriod'].startDate = new Date(startDate);
      if (endDate) query['scope.timePeriod'].endDate = new Date(endDate);
    }

    const analyses = await CostAnalysis
      .find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await CostAnalysis.countDocuments(query);

    res.json({
      success: true,
      data: analyses,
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

// POST /api/analytics/cost-analysis - Create cost analysis
router.post('/cost-analysis', async (req, res) => {
  try {
    const {
      analysisType,
      scope,
      metrics = {},
      breakdown = {},
      trends = {},
      optimization = {},
      benchmarking = {},
      alerts = []
    } = req.body;

    const analysisId = `COST_ANALYSIS_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const analysis = new CostAnalysis({
      analysisId,
      analysisType,
      scope,
      metrics,
      breakdown,
      trends,
      optimization,
      benchmarking,
      alerts
    });

    await analysis.save();

    res.status(201).json({
      success: true,
      data: analysis
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/revenue - Get revenue tracking
router.get('/revenue', async (req, res) => {
  try {
    const { 
      source,
      startDate,
      endDate,
      status,
      limit = 50,
      skip = 0 
    } = req.query;

    const query = {};
    if (source) query.source = source;
    if (status) query['collection.status'] = status;
    
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const revenue = await RevenueTracking
      .find(query)
      .populate('collection.collectedBy', 'username email')
      .sort({ date: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await RevenueTracking.countDocuments(query);

    // Calculate summary by source
    const sourceSummary = await RevenueTracking.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$source',
          totalAmount: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { totalAmount: -1 } }
    ]);

    res.json({
      success: true,
      data: revenue,
      summary: sourceSummary,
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

// POST /api/analytics/revenue - Create revenue record
router.post('/revenue', async (req, res) => {
  try {
    const {
      source,
      description,
      amount,
      date,
      case: caseInfo,
      collection = {},
      penalties = {},
      documentation = {}
    } = req.body;

    const revenueId = `REVENUE_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const revenue = new RevenueTracking({
      revenueId,
      source,
      description,
      amount,
      date,
      case: caseInfo,
      collection,
      penalties,
      documentation
    });

    await revenue.save();

    res.status(201).json({
      success: true,
      data: revenue
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/budget/summary - Get budget summary
router.get('/budget/summary', async (req, res) => {
  try {
    const { 
      fiscalYear,
      department,
      timeRange = 'current' 
    } = req.query;

    let dateFilter = {};
    const currentDate = new Date();

    switch (timeRange) {
      case 'current':
        dateFilter = {
          'timeline.startDate': { $lte: currentDate },
          'timeline.endDate': { $gte: currentDate }
        };
        break;
      case 'year':
        dateFilter = {
          fiscalYear: fiscalYear || new Date().getFullYear()
        };
        break;
    }

    const query = {
      ...dateFilter,
      ...(department && { department })
    };

    // Budget summary
    const budgetSummary = await Budget.aggregate([
      { $match: query },
      {
        $group: {
          _id: null,
          totalAllocated: { $sum: '$amount.allocated' },
          totalSpent: { $sum: '$amount.spent' },
          totalCommitted: { $sum: '$amount.committed' },
          totalAvailable: { $sum: '$amount.available' },
          budgetCount: { $sum: 1 }
        }
      }
    ]);

    // Department breakdown
    const departmentBreakdown = await Budget.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$department',
          allocated: { $sum: '$amount.allocated' },
          spent: { $sum: '$amount.spent' },
          available: { $sum: '$amount.available' },
          count: { $sum: 1 }
        }
      },
      { $sort: { allocated: -1 } }
    ]);

    // Expense trends (last 6 months)
    const expenseTrends = await ExpenseTracking.aggregate([
      {
        $match: {
          date: { 
            $gte: new Date(currentDate.getFullYear(), currentDate.getMonth() - 6, 1) 
          }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' }
          },
          totalAmount: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const summary = budgetSummary[0] || {
      totalAllocated: 0,
      totalSpent: 0,
      totalCommitted: 0,
      totalAvailable: 0,
      budgetCount: 0
    };

    res.json({
      success: true,
      data: {
        budgetSummary: summary,
        departmentBreakdown,
        expenseTrends,
        timeRange,
        criteria: { fiscalYear, department }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/budget/variance - Get budget variance analysis
router.get('/budget/variance', async (req, res) => {
  try {
    const { 
      fiscalYear,
      department,
      tolerance = 10 
    } = req.query;

    const query = {};
    if (fiscalYear) query.fiscalYear = fiscalYear;
    if (department) query.department = department;

    const budgets = await Budget.find(query);

    const varianceAnalysis = budgets.map(budget => {
      const variance = budget.categories.map(cat => {
        const variancePercent = ((cat.spent - cat.allocated) / cat.allocated) * 100;
        return {
          category: cat.category,
          allocated: cat.allocated,
          spent: cat.spent,
          variance: cat.spent - cat.allocated,
          variancePercent,
          status: Math.abs(variancePercent) > tolerance ? 'over_budget' : 'within_budget'
        };
      });

      const overallVariance = budget.amount.spent - budget.amount.allocated;
      const overallVariancePercent = (overallVariance / budget.amount.allocated) * 100;

      return {
        budgetId: budget.budgetId,
        department: budget.department,
        fiscalYear: budget.fiscalYear,
        overallVariance,
        overallVariancePercent,
        categoryVariance: variance,
        status: Math.abs(overallVariancePercent) > tolerance ? 'over_budget' : 'within_budget'
      };
    });

    const overBudgetCount = varianceAnalysis.filter(analysis => 
      analysis.status === 'over_budget'
    ).length;

    res.json({
      success: true,
      data: {
        varianceAnalysis,
        summary: {
          totalBudgets: varianceAnalysis.length,
          overBudgetCount,
          overBudgetPercentage: (overBudgetCount / varianceAnalysis.length) * 100
        },
        tolerance: parseInt(tolerance)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/cost/forecasting - Get cost forecasting
router.get('/cost/forecasting', async (req, res) => {
  try {
    const { 
      department,
      category,
      horizon = 12, // months
      method = 'linear' 
    } = req.query;

    // Get historical data
    const historicalData = await ExpenseTracking.aggregate([
      {
        $match: {
          ...(department && { category: department }),
          ...(category && { category }),
          date: { $gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) } // Last year
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' }
          },
          totalAmount: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Simple linear forecasting (in real implementation, would use more sophisticated algorithms)
    const forecast = generateForecast(historicalData, parseInt(horizon), method);

    res.json({
      success: true,
      data: {
        historical: historicalData,
        forecast,
        method,
        parameters: { department, category, horizon: parseInt(horizon) }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Helper function for forecasting
function generateForecast(historicalData, horizon, method) {
  if (historicalData.length < 2) {
    return {
      forecasts: [],
      confidence: 0,
      method: 'insufficient_data'
    };
  }

  // Calculate trend
  const values = historicalData.map(d => d.totalAmount);
  const n = values.length;
  
  // Simple linear regression
  const sumX = values.reduce((sum, _, i) => sum + i, 0);
  const sumY = values.reduce((sum, val) => sum + val, 0);
  const sumXY = values.reduce((sum, val, i) => sum + i * val, 0);
  const sumXX = values.reduce((sum, _, i) => sum + i * i, 0);

  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  const forecasts = [];
  for (let i = 0; i < horizon; i++) {
    const x = n + i;
    const y = intercept + slope * x;
    forecasts.push({
      period: i + 1,
      forecast: Math.max(0, y), // Ensure non-negative
      confidence: Math.max(0, 95 - i * 5) // Decreasing confidence
    });
  }

  return {
    forecasts,
    confidence: 85, // Base confidence
    method,
    slope,
    intercept
  };
}

module.exports = router;