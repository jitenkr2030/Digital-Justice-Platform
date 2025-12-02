const express = require('express');
const {
  CrimePattern,
  CrimeHeatMap
} = require('../models/CrimeMapping');

const router = express.Router();

// GET /api/analytics/crime-patterns - Get crime patterns
router.get('/crime-patterns', async (req, res) => {
  try {
    const { 
      patternType, 
      location, 
      startDate, 
      endDate, 
      reviewStatus = 'approved',
      limit = 50,
      skip = 0 
    } = req.query;

    const query = {};
    if (patternType) query.patternType = patternType;
    if (reviewStatus) query.reviewStatus = reviewStatus;
    
    if (startDate || endDate) {
      query['timeRange.start'] = startDate ? { $gte: new Date(startDate) } : new Date(0);
      query['timeRange.end'] = endDate ? { $lte: new Date(endDate) } : new Date();
    }

    if (location) {
      query['location.address'] = { $regex: location, $options: 'i' };
    }

    const patterns = await CrimePattern
      .find(query)
      .populate('analyst', 'username email')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await CrimePattern.countDocuments(query);

    res.json({
      success: true,
      data: patterns,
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

// POST /api/analytics/crime-patterns - Create crime pattern analysis
router.post('/crime-patterns', async (req, res) => {
  try {
    const {
      patternType,
      analysisType,
      location,
      timeRange,
      crimeData,
      insights,
      patterns = {}
    } = req.body;

    const patternId = `PATTERN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const pattern = new CrimePattern({
      patternId,
      patternType,
      analysisType,
      location,
      timeRange,
      crimeData,
      insights,
      patterns,
      analyst: req.user.id,
      reviewStatus: 'draft'
    });

    await pattern.save();

    res.status(201).json({
      success: true,
      data: pattern
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/crime-patterns/:patternId - Get specific crime pattern
router.get('/crime-patterns/:patternId', async (req, res) => {
  try {
    const pattern = await CrimePattern
      .findOne({ patternId: req.params.patternId })
      .populate('analyst', 'username email')
      .populate('auditTrail.performedBy', 'username email');

    if (!pattern) {
      return res.status(404).json({
        success: false,
        error: 'Crime pattern not found'
      });
    }

    res.json({
      success: true,
      data: pattern
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/analytics/crime-patterns/:patternId - Update crime pattern
router.put('/crime-patterns/:patternId', async (req, res) => {
  try {
    const updateData = {
      ...req.body,
      auditTrail: {
        action: 'updated',
        performedBy: req.user.id,
        timestamp: new Date(),
        details: 'Pattern data updated'
      }
    };

    const pattern = await CrimePattern.findOneAndUpdate(
      { patternId: req.params.patternId },
      updateData,
      { new: true, runValidators: true }
    ).populate('analyst', 'username email');

    if (!pattern) {
      return res.status(404).json({
        success: false,
        error: 'Crime pattern not found'
      });
    }

    res.json({
      success: true,
      data: pattern
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/analytics/crime-patterns/:patternId/approve - Approve pattern for publication
router.post('/crime-patterns/:patternId/approve', async (req, res) => {
  try {
    const pattern = await CrimePattern.findOneAndUpdate(
      { patternId: req.params.patternId },
      {
        reviewStatus: 'approved',
        auditTrail: {
          action: 'approved',
          performedBy: req.user.id,
          timestamp: new Date(),
          details: 'Pattern approved for publication'
        }
      },
      { new: true }
    );

    if (!pattern) {
      return res.status(404).json({
        success: false,
        error: 'Crime pattern not found'
      });
    }

    res.json({
      success: true,
      data: pattern,
      message: 'Pattern approved successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/heatmap - Get crime heatmaps
router.get('/heatmap', async (req, res) => {
  try {
    const { 
      type = 'real_time',
      geographicArea,
      timeParameters,
      status = 'active',
      limit = 20,
      skip = 0 
    } = req.query;

    const query = {};
    if (type) query.type = type;
    if (status) query.status = status;

    const heatmaps = await CrimeHeatMap
      .find(query)
      .populate('analyst', 'username email')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await CrimeHeatMap.countDocuments(query);

    res.json({
      success: true,
      data: heatmaps,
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

// POST /api/analytics/heatmap - Create crime heatmap
router.post('/heatmap', async (req, res) => {
  try {
    const {
      mapName,
      type,
      geographicArea,
      timeParameters,
      heatData,
      predictions = {},
      filters = {},
      layerConfig = {}
    } = req.body;

    const heatmapId = `HEATMAP_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const heatmap = new CrimeHeatMap({
      heatmapId,
      mapName,
      type,
      geographicArea,
      timeParameters,
      heatData,
      predictions,
      filters,
      layerConfig,
      analyst: req.user.id,
      status: 'generating'
    });

    await heatmap.save();

    res.status(201).json({
      success: true,
      data: heatmap
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/heatmap/:heatmapId - Get specific heatmap
router.get('/heatmap/:heatmapId', async (req, res) => {
  try {
    const heatmap = await CrimeHeatMap
      .findOne({ heatmapId: req.params.heatmapId })
      .populate('analyst', 'username email');

    if (!heatmap) {
      return res.status(404).json({
        success: false,
        error: 'Heatmap not found'
      });
    }

    res.json({
      success: true,
      data: heatmap
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/analytics/heatmap/:heatmapId - Update heatmap
router.put('/heatmap/:heatmapId', async (req, res) => {
  try {
    const heatmap = await CrimeHeatMap.findOneAndUpdate(
      { heatmapId: req.params.heatmapId },
      req.body,
      { new: true, runValidators: true }
    ).populate('analyst', 'username email');

    if (!heatmap) {
      return res.status(404).json({
        success: false,
        error: 'Heatmap not found'
      });
    }

    res.json({
      success: true,
      data: heatmap
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/heatmap/public - Get public heatmaps
router.get('/heatmap/public', async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const publicHeatmaps = await CrimeHeatMap
      .find({ 
        'sharing.isPublic': true,
        status: 'active'
      })
      .select('heatmapId mapName type geographicArea heatData layerConfig analyst createdAt')
      .populate('analyst', 'username')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: publicHeatmaps
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/crime-statistics - Get crime statistics
router.get('/crime-statistics', async (req, res) => {
  try {
    const { 
      location,
      startDate,
      endDate,
      crimeType,
      timeRange = '30d' 
    } = req.query;

    // Calculate default date range
    const end = endDate ? new Date(endDate) : new Date();
    const start = startDate ? new Date(startDate) : new Date();

    if (!startDate && !endDate) {
      switch (timeRange) {
        case '7d':
          start.setDate(end.getDate() - 7);
          break;
        case '30d':
          start.setDate(end.getDate() - 30);
          break;
        case '90d':
          start.setDate(end.getDate() - 90);
          break;
        case '1y':
          start.setFullYear(end.getFullYear() - 1);
          break;
        default:
          start.setDate(end.getDate() - 30);
      }
    }

    const query = {
      'timeRange.start': { $gte: start },
      'timeRange.end': { $lte: end },
      reviewStatus: 'approved'
    };

    if (crimeType) {
      query['crimeData.crimeTypes.type'] = crimeType;
    }

    const patterns = await CrimePattern.find(query).select('crimeData location patterns insights timeRange');

    // Aggregate statistics
    const stats = {
      timeRange: {
        start: start,
        end: end
      },
      totalIncidents: patterns.reduce((sum, pattern) => sum + pattern.crimeData.totalIncidents, 0),
      crimeTypes: {},
      geographic: {
        areas: [],
        hotspots: []
      },
      trends: {
        increasing: 0,
        decreasing: 0,
        stable: 0
      },
      severity: {
        low: 0,
        medium: 0,
        high: 0,
        critical: 0
      }
    };

    // Process patterns to extract statistics
    patterns.forEach(pattern => {
      // Crime type distribution
      pattern.crimeData.crimeTypes.forEach(crime => {
        stats.crimeTypes[crime.type] = (stats.crimeTypes[crime.type] || 0) + crime.count;
      });

      // Geographic distribution
      if (pattern.location.address) {
        const area = pattern.location.address.split(',')[0];
        stats.geographic.areas.push(area);
      }

      // Trend analysis
      if (pattern.insights.trendAnalysis) {
        stats.trends[pattern.insights.trendAnalysis.direction]++;
      }

      // Severity distribution
      Object.keys(stats.severity).forEach(level => {
        if (pattern.crimeData.severity[level]) {
          stats.severity[level] += pattern.crimeData.severity[level];
        }
      });
    });

    // Calculate most affected areas
    const areaCounts = {};
    stats.geographic.areas.forEach(area => {
      areaCounts[area] = (areaCounts[area] || 0) + 1;
    });
    stats.geographic.areas = Object.entries(areaCounts)
      .map(([area, count]) => ({ area, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/crime-hotspots - Get crime hotspots
router.get('/crime-hotspots', async (req, res) => {
  try {
    const { 
      radius = 1000, // meters
      minIncidents = 5,
      timeRange = '30d',
      crimeType 
    } = req.query;

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - parseInt(timeRange.replace('d', '')));

    const query = {
      'timeRange.start': { $gte: startDate },
      'timeRange.end': { $lte: endDate },
      reviewStatus: 'approved'
    };

    if (crimeType) {
      query['crimeData.crimeTypes.type'] = crimeType;
    }

    const patterns = await CrimePattern
      .find(query)
      .select('patternId location crimeData insights patterns')
      .sort({ 'crimeData.totalIncidents': -1 });

    // Aggregate hotspots by location
    const hotspots = {};
    
    patterns.forEach(pattern => {
      const key = `${pattern.location.coordinates[0].toFixed(3)}_${pattern.location.coordinates[1].toFixed(3)}`;
      
      if (!hotspots[key]) {
        hotspots[key] = {
          coordinates: pattern.location.coordinates,
          totalIncidents: 0,
          crimeTypes: {},
          severity: { low: 0, medium: 0, high: 0, critical: 0 },
          address: pattern.location.address,
          patterns: []
        };
      }

      hotspots[key].totalIncidents += pattern.crimeData.totalIncidents;
      
      // Aggregate crime types
      pattern.crimeData.crimeTypes.forEach(crime => {
        hotspots[key].crimeTypes[crime.type] = (hotspots[key].crimeTypes[crime.type] || 0) + crime.count;
      });

      // Aggregate severity
      Object.keys(hotspots[key].severity).forEach(level => {
        if (pattern.crimeData.severity[level]) {
          hotspots[key].severity[level] += pattern.crimeData.severity[level];
        }
      });

      hotspots[key].patterns.push({
        patternId: pattern.patternId,
        riskScore: pattern.insights.riskScore,
        trends: pattern.insights.trendAnalysis
      });
    });

    // Filter by minimum incidents and convert to array
    const hotspotArray = Object.values(hotspots)
      .filter(hotspot => hotspot.totalIncidents >= parseInt(minIncidents))
      .sort((a, b) => b.totalIncidents - a.totalIncidents)
      .slice(0, 50);

    res.json({
      success: true,
      data: {
        hotspots: hotspotArray,
        total: hotspotArray.length,
        criteria: {
          radius: parseInt(radius),
          minIncidents: parseInt(minIncidents),
          timeRange,
          crimeType
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;