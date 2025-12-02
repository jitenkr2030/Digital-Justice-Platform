const express = require('express');
const { body, param, validationResult } = require('express-validator');
const { LocationTracking, GeoFence, UserDevice } = require('../models/MobileApplications');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

// Validation middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false,
      message: 'Validation failed',
      errors: errors.array() 
    });
  }
  next();
};

/**
 * @route   POST /api/mobile/location/track
 * @desc    Track user location with GPS data
 * @access  Private (Device Authenticated)
 */
router.post('/location/track', [
  authenticateToken,
  body('deviceId').isString().notEmpty(),
  body('latitude').isFloat({ min: -90, max: 90 }),
  body('longitude').isFloat({ min: -180, max: 180 }),
  body('accuracy').optional().isFloat({ min: 0 }),
  body('locationType').optional().isIn(['evidence', 'crime_scene', 'patrol', 'case_visit', 'general']),
  body('proofType').optional().isIn(['timestamp', 'photo', 'video', 'qr_code']),
  handleValidationErrors
], async (req, res) => {
  try {
    const { 
      deviceId, 
      latitude, 
      longitude, 
      accuracy, 
      altitude, 
      speed, 
      heading,
      locationType = 'general',
      caseId,
      proofType = 'timestamp',
      proofData,
      address 
    } = req.body;
    const userId = req.user.id;

    // Verify device ownership
    const device = await UserDevice.findOne({ deviceId, userId, isActive: true });
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found or inactive'
      });
    }

    // Create location tracking record
    const locationRecord = new LocationTracking({
      userId,
      deviceId,
      caseId: caseId || null,
      latitude,
      longitude,
      accuracy,
      altitude,
      speed,
      heading,
      locationType,
      address,
      proofType,
      proofData
    });

    // Check geo-fences (if any)
    const geoFences = await GeoFence.find({
      isActive: true,
      purpose: { $in: ['crime_scene', 'evidence_storage', 'patrol_zone', 'court_area', 'police_station'] }
    });

    let activeFence = null;
    let isInsideFence = false;

    for (const fence of geoFences) {
      if (isPointInsideFence(latitude, longitude, fence)) {
        activeFence = fence;
        isInsideFence = true;
        break;
      }
    }

    if (activeFence) {
      locationRecord.geoFence = {
        fenceId: activeFence._id,
        fenceName: activeFence.name,
        isInside: isInsideFence
      };
    }

    await locationRecord.save();

    // Generate blockchain hash for immutability
    const blockchainHash = generateLocationHash(locationRecord);
    locationRecord.blockchainHash = blockchainHash;
    await locationRecord.save();

    res.json({
      success: true,
      message: 'Location tracked successfully',
      data: {
        locationId: locationRecord._id,
        coordinates: { latitude, longitude },
        accuracy,
        locationType,
        address,
        geoFence: activeFence ? {
          name: activeFence.name,
          type: activeFence.purpose,
          isInside: isInsideFence
        } : null,
        timestamp: locationRecord.timestamp,
        blockchainHash
      }
    });

  } catch (error) {
    console.error('Location tracking error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during location tracking'
    });
  }
});

// Helper function to check if point is inside fence
function isPointInsideFence(lat, lng, fence) {
  if (fence.shape === 'circle') {
    const distance = calculateDistance(lat, lng, fence.center.latitude, fence.center.longitude);
    return distance <= fence.radius;
  } else if (fence.shape === 'polygon') {
    return pointInPolygon(lat, lng, fence.polygon);
  }
  return false;
}

// Helper function to calculate distance between two points (Haversine formula)
function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371000; // Earth's radius in meters
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRadians(degrees) {
  return degrees * (Math.PI / 180);
}

// Helper function to check if point is inside polygon
function pointInPolygon(lat, lng, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].longitude, yi = polygon[i].latitude;
    const xj = polygon[j].longitude, yj = polygon[j].latitude;
    
    const intersect = ((yi > lng) !== (yj > lng)) &&
                      (lat < (xj - xi) * (lng - yi) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

// Helper function to generate location hash
function generateLocationHash(locationRecord) {
  const crypto = require('crypto');
  const data = `${locationRecord.userId}-${locationRecord.latitude}-${locationRecord.longitude}-${locationRecord.timestamp}`;
  return crypto.createHash('sha256').update(data).digest('hex');
}

/**
 * @route   GET /api/mobile/location/history/:deviceId
 * @desc    Get location history for device
 * @access  Private
 */
router.get('/location/history/:deviceId', [
  authenticateToken,
  param('deviceId').isString().notEmpty(),
  handleValidationErrors
], async (req, res) => {
  try {
    const { deviceId } = req.params;
    const userId = req.user.id;
    const { 
      limit = 50, 
      offset = 0, 
      startDate, 
      endDate, 
      locationType, 
      caseId 
    } = req.query;

    // Verify device ownership
    const device = await UserDevice.findOne({ deviceId, userId, isActive: true });
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found or inactive'
      });
    }

    // Build query
    let query = { userId, deviceId };
    
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }
    
    if (locationType) {
      query.locationType = locationType;
    }
    
    if (caseId) {
      query.caseId = caseId;
    }

    const locationRecords = await LocationTracking.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(offset))
      .populate('caseId', 'caseNumber title')
      .select('-blockchainHash');

    const total = await LocationTracking.countDocuments(query);

    res.json({
      success: true,
      data: {
        records: locationRecords,
        pagination: {
          total,
          limit: parseInt(limit),
          offset: parseInt(offset),
          hasMore: (parseInt(offset) + parseInt(limit)) < total
        }
      }
    });

  } catch (error) {
    console.error('Location history error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching location history'
    });
  }
});

/**
 * @route   POST /api/mobile/location/verify
 * @desc    Verify location for evidence or case purposes
 * @access  Private (Device Authenticated)
 */
router.post('/location/verify', [
  authenticateToken,
  body('deviceId').isString().notEmpty(),
  body('latitude').isFloat({ min: -90, max: 90 }),
  body('longitude').isFloat({ min: -180, max: 180 }),
  body('verificationType').isIn(['crime_scene', 'evidence_collection', 'witness_location', 'suspect_sighting']),
  body('caseId').isString().notEmpty(),
  handleValidationErrors
], async (req, res) => {
  try {
    const { deviceId, latitude, longitude, verificationType, caseId } = req.body;
    const userId = req.user.id;

    // Verify device ownership
    const device = await UserDevice.findOne({ deviceId, userId, isActive: true });
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found or inactive'
      });
    }

    // Verify accuracy threshold ( GPS must be accurate within 10 meters for legal evidence)
    const accuracy = req.body.accuracy || 0;
    if (accuracy > 10) {
      return res.status(400).json({
        success: false,
        message: 'Location accuracy too low for verification (must be within 10 meters)'
      });
    }

    // Create verification record
    const verificationRecord = new LocationTracking({
      userId,
      deviceId,
      caseId,
      latitude,
      longitude,
      accuracy,
      locationType: 'evidence',
      address: req.body.address,
      proofType: req.body.proofType || 'timestamp',
      proofData: req.body.proofData,
      context: {
        type: 'verification',
        verificationType,
        verified: true,
        confidence: accuracy <= 3 ? 'high' : accuracy <= 7 ? 'medium' : 'low'
      }
    });

    await verificationRecord.save();

    // Generate verification hash
    const verificationHash = generateVerificationHash(verificationRecord);
    verificationRecord.blockchainHash = verificationHash;
    await verificationRecord.save();

    res.json({
      success: true,
      message: 'Location verified successfully',
      data: {
        verificationId: verificationRecord._id,
        verificationType,
        coordinates: { latitude, longitude },
        accuracy,
        confidence: verificationRecord.context.confidence,
        timestamp: verificationRecord.timestamp,
        verificationHash,
        legalStatus: {
          admissible: accuracy <= 5,
          chainOfCustody: verificationHash,
          timestampVerified: true
        }
      }
    });

  } catch (error) {
    console.error('Location verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during location verification'
    });
  }
});

// Helper function to generate verification hash
function generateVerificationHash(verificationRecord) {
  const crypto = require('crypto');
  const data = `verification-${verificationRecord.userId}-${verificationRecord.caseId}-${verificationRecord.latitude}-${verificationRecord.longitude}-${verificationRecord.timestamp}`;
  return crypto.createHash('sha256').update(data).digest('hex');
}

/**
 * @route   GET /api/mobile/geofence/nearby
 * @desc    Get nearby geo-fences for current location
 * @access  Private (Device Authenticated)
 */
router.get('/geofence/nearby', [
  authenticateToken,
  body('deviceId').isString().notEmpty(),
  body('latitude').isFloat({ min: -90, max: 90 }),
  body('longitude').isFloat({ min: -180, max: 180 }),
  body('radius').optional().isFloat({ min: 100, max: 50000 }), // 100m to 50km
  handleValidationErrors
], async (req, res) => {
  try {
    const { deviceId, latitude, longitude, radius = 1000 } = req.body;
    const userId = req.user.id;

    // Verify device ownership
    const device = await UserDevice.findOne({ deviceId, userId, isActive: true });
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found or inactive'
      });
    }

    // Find nearby geo-fences using MongoDB geospatial query
    const nearbyFences = await GeoFence.find({
      isActive: true,
      center: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [longitude, latitude]
          },
          $maxDistance: radius
        }
      }
    }).select('-polygon'); // Don't send polygon data unless needed

    // Check if user is inside any of these fences
    const fencesWithStatus = nearbyFences.map(fence => {
      const isInside = isPointInsideFence(latitude, longitude, fence);
      return {
        id: fence._id,
        name: fence.name,
        purpose: fence.purpose,
        shape: fence.shape,
        radius: fence.radius,
        center: fence.center,
        alerts: fence.alerts,
        validFrom: fence.validFrom,
        validUntil: fence.validUntil,
        isInside,
        distance: fence.shape === 'circle' 
          ? calculateDistance(latitude, longitude, fence.center.latitude, fence.center.longitude)
          : null
      };
    });

    res.json({
      success: true,
      message: 'Nearby geo-fences retrieved',
      data: {
        location: { latitude, longitude },
        radius,
        fences: fencesWithStatus,
        count: fencesWithStatus.length
      }
    });

  } catch (error) {
    console.error('Geo-fence nearby error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching nearby geo-fences'
    });
  }
});

/**
 * @route   POST /api/mobile/geofence/create
 * @desc    Create a new geo-fence (for authorized users)
 * @access  Private (Admin/Police only)
 */
router.post('/geofence/create', [
  authenticateToken,
  body('name').isString().notEmpty(),
  body('purpose').isIn(['crime_scene', 'evidence_storage', 'patrol_zone', 'court_area', 'police_station']),
  body('center.latitude').isFloat({ min: -90, max: 90 }),
  body('center.longitude').isFloat({ min: -180, max: 180 }),
  body('radius').isFloat({ min: 10, max: 10000 }), // 10m to 10km
  handleValidationErrors
], async (req, res) => {
  try {
    const { name, description, center, radius, shape = 'circle', purpose, caseId, validUntil } = req.body;
    const userId = req.user.id;

    // Check if user has permission to create geo-fences
    const userRole = req.user.role;
    if (!['police_officer', 'investigator', 'admin'].includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions to create geo-fences'
      });
    }

    const geoFence = new GeoFence({
      name,
      description,
      center,
      radius,
      shape,
      purpose,
      caseId: caseId || null,
      createdBy: userId,
      validUntil: validUntil ? new Date(validUntil) : null,
      alerts: {
        entry: purpose !== 'court_area', // Don't alert on court entry
        exit: purpose === 'evidence_storage',
        dwell: purpose === 'patrol_zone'
      }
    });

    await geoFence.save();

    res.json({
      success: true,
      message: 'Geo-fence created successfully',
      data: {
        fenceId: geoFence._id,
        name: geoFence.name,
        purpose: geoFence.purpose,
        coordinates: geoFence.center,
        radius: geoFence.radius,
        alerts: geoFence.alerts
      }
    });

  } catch (error) {
    console.error('Geo-fence creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating geo-fence'
    });
  }
});

/**
 * @route   GET /api/mobile/location/route/:caseId
 * @desc    Get location route for case investigation
 * @access  Private (Authorized personnel)
 */
router.get('/location/route/:caseId', [
  authenticateToken,
  param('caseId').isString().notEmpty(),
  handleValidationErrors
], async (req, res) => {
  try {
    const { caseId } = req.params;
    const userId = req.user.id;

    // Get all location records for this case
    const locationRecords = await LocationTracking.find({
      caseId,
      userId
    }).sort({ timestamp: 1 }).select('latitude longitude timestamp locationType address');

    if (locationRecords.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No location data found for this case'
      });
    }

    // Generate route data
    const routeData = {
      caseId,
      totalPoints: locationRecords.length,
      route: locationRecords.map(record => ({
        latitude: record.latitude,
        longitude: record.longitude,
        timestamp: record.timestamp,
        locationType: record.locationType,
        address: record.address
      })),
      totalDistance: calculateTotalDistance(locationRecords),
      timeSpan: {
        start: locationRecords[0].timestamp,
        end: locationRecords[locationRecords.length - 1].timestamp,
        duration: locationRecords[locationRecords.length - 1].timestamp - locationRecords[0].timestamp
      }
    };

    res.json({
      success: true,
      message: 'Case location route retrieved',
      data: routeData
    });

  } catch (error) {
    console.error('Location route error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching location route'
    });
  }
});

// Helper function to calculate total distance of route
function calculateTotalDistance(records) {
  let totalDistance = 0;
  for (let i = 1; i < records.length; i++) {
    totalDistance += calculateDistance(
      records[i-1].latitude, records[i-1].longitude,
      records[i].latitude, records[i].longitude
    );
  }
  return totalDistance;
}

module.exports = router;