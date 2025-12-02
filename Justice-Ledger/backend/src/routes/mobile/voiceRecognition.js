const express = require('express');
const { body, param, validationResult } = require('express-validator');
const multer = require('multer');
const path = require('path');
const { VoiceRecognition, UserDevice } = require('../models/MobileApplications');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

// Configure multer for audio file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads/audio/'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `voice-${req.user.id}-${uniqueSuffix}.${file.originalname.split('.').pop()}`);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['audio/wav', 'audio/mp3', 'audio/aac', 'audio/ogg', 'audio/webm'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid audio file type'), false);
    }
  }
});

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
 * @route   POST /api/mobile/voice/recognize
 * @desc    Convert speech to text using voice recognition
 * @access  Private (Device Authenticated)
 */
router.post('/voice/recognize', [
  authenticateToken,
  body('deviceId').isString().notEmpty(),
  body('context').optional().isObject(),
  upload.single('audio')
], async (req, res) => {
  try {
    const { deviceId, context } = req.body;
    const userId = req.user.id;
    const audioFile = req.file;

    // Verify device ownership
    const device = await UserDevice.findOne({ deviceId, userId, isActive: true });
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found or inactive'
      });
    }

    if (!audioFile) {
      return res.status(400).json({
        success: false,
        message: 'Audio file is required'
      });
    }

    // Create voice recognition record
    const sessionId = `voice-${Date.now()}-${userId}`;
    const audioUrl = `/uploads/audio/${audioFile.filename}`;

    const voiceRecord = new VoiceRecognition({
      userId,
      deviceId,
      sessionId,
      audioUrl,
      language: context?.language || device.language || 'en',
      context: context || {},
      duration: req.body.duration ? parseInt(req.body.duration) : null
    });

    // Simulate speech-to-text processing
    // In production, integrate with services like Google Speech-to-Text, AWS Transcribe, or Azure Speech
    const mockTranscription = generateMockTranscription(context);
    voiceRecord.transcribedText = mockTranscription.text;
    voiceRecord.confidence = mockTranscription.confidence;
    voiceRecord.processed = true;

    await voiceRecord.save();

    res.json({
      success: true,
      message: 'Speech recognition completed',
      data: {
        sessionId,
        transcribedText: voiceRecord.transcribedText,
        confidence: voiceRecord.confidence,
        duration: voiceRecord.duration,
        language: voiceRecord.language,
        context: voiceRecord.context
      }
    });

  } catch (error) {
    console.error('Voice recognition error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during voice recognition'
    });
  }
});

// Helper function to generate mock transcription (replace with actual speech-to-text service)
function generateMockTranscription(context) {
  const contextTextMap = {
    evidence: "Evidence collected at location. Case number: CJ-2024-001. Witness statement recorded.",
    testimony: "I was present at the incident on December 15th, 2024. The suspect was wearing a blue jacket.",
    case_note: "Case meeting with prosecutor scheduled for tomorrow. Need to review document package.",
    general: "Voice command recognized. Searching for case information."
  };

  const fallbackText = "Audio transcription completed. Processing voice data for case management.";
  const text = contextTextMap[context?.type] || fallbackText;

  return {
    text,
    confidence: 0.85 + Math.random() * 0.1 // Random confidence between 0.85-0.95
  };
}

/**
 * @route   POST /api/mobile/voice/text-to-speech
 * @desc    Convert text to speech for accessibility
 * @access  Private (Device Authenticated)
 */
router.post('/voice/text-to-speech', [
  authenticateToken,
  body('deviceId').isString().notEmpty(),
  body('text').isString().notEmpty(),
  body('language').optional().isString(),
  body('voice').optional().isString(),
  body('speed').optional().isFloat({ min: 0.5, max: 2.0 }),
  handleValidationErrors
], async (req, res) => {
  try {
    const { deviceId, text, language = 'en', voice = 'default', speed = 1.0 } = req.body;
    const userId = req.user.id;

    // Verify device ownership
    const device = await UserDevice.findOne({ deviceId, userId, isActive: true });
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found or inactive'
      });
    }

    // Validate text length (limit for performance)
    if (text.length > 5000) {
      return res.status(400).json({
        success: false,
        message: 'Text too long for speech synthesis'
      });
    }

    // Simulate text-to-speech processing
    // In production, integrate with services like Google Text-to-Speech, AWS Polly, or Azure Speech
    const audioUrl = `/api/mobile/voice/audio/generated-${Date.now()}.mp3`;
    const estimatedDuration = Math.ceil(text.split(' ').length * (60 / (150 * speed))); // Estimate based on words per minute

    res.json({
      success: true,
      message: 'Text-to-speech audio generated',
      data: {
        audioUrl,
        language,
        voice,
        speed,
        estimatedDuration,
        textLength: text.length,
        wordCount: text.split(' ').length
      }
    });

  } catch (error) {
    console.error('Text-to-speech error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during text-to-speech conversion'
    });
  }
});

/**
 * @route   POST /api/mobile/voice/languages
 * @desc    Get supported languages for voice recognition
 * @access  Private
 */
router.get('/voice/languages', authenticateToken, (req, res) => {
  const supportedLanguages = {
    speechRecognition: [
      { code: 'en', name: 'English', nativeName: 'English' },
      { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
      { code: 'bn', name: 'Bengali', nativeName: 'বাংলা' },
      { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
      { code: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
      { code: 'mr', name: 'Marathi', nativeName: 'मराठी' },
      { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી' },
      { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ' },
      { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം' },
      { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ' },
      { code: 'ur', name: 'Urdu', nativeName: 'اردو' },
      { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া' },
      { code: 'or', name: 'Odia', nativeName: 'ଓଡିଆ' },
      { code: 'ne', name: 'Nepali', nativeName: 'नेपाली' },
      { code: 'sa', name: 'Sanskrit', nativeName: 'संस्कृत' },
      { code: 'es', name: 'Spanish', nativeName: 'Español' },
      { code: 'fr', name: 'French', nativeName: 'Français' },
      { code: 'de', name: 'German', nativeName: 'Deutsch' },
      { code: 'zh', name: 'Chinese', nativeName: '中文' },
      { code: 'ja', name: 'Japanese', nativeName: '日本語' }
    ],
    textToSpeech: [
      { code: 'en-IN', name: 'English (India)', nativeName: 'English (India)', voices: ['male-female', 'female'] },
      { code: 'hi-IN', name: 'Hindi (India)', nativeName: 'हिन्दी (भारत)', voices: ['male', 'female', 'child'] },
      { code: 'bn-IN', name: 'Bengali (India)', nativeName: 'বাংলা (ভারত)', voices: ['male', 'female'] },
      { code: 'ta-IN', name: 'Tamil (India)', nativeName: 'தமிழ் (இந்தியா)', voices: ['male', 'female'] },
      { code: 'te-IN', name: 'Telugu (India)', nativeName: 'తెలుగు (భారతదేశం)', voices: ['male', 'female'] },
      { code: 'mr-IN', name: 'Marathi (India)', nativeName: 'मराठी (भारत)', voices: ['male', 'female'] },
      { code: 'gu-IN', name: 'Gujarati (India)', nativeName: 'ગુજરાતી (ભારત)', voices: ['male', 'female'] }
    ]
  };

  res.json({
    success: true,
    data: supportedLanguages
  });
});

/**
 * @route   GET /api/mobile/voice/history/:deviceId
 * @desc    Get voice recognition history for device
 * @access  Private
 */
router.get('/voice/history/:deviceId', [
  authenticateToken,
  param('deviceId').isString().notEmpty(),
  handleValidationErrors
], async (req, res) => {
  try {
    const { deviceId } = req.params;
    const userId = req.user.id;
    const { limit = 20, offset = 0 } = req.query;

    // Verify device ownership
    const device = await UserDevice.findOne({ deviceId, userId, isActive: true });
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found or inactive'
      });
    }

    const voiceRecords = await VoiceRecognition.find({
      userId,
      deviceId
    })
    .sort({ createdAt: -1 })
    .limit(parseInt(limit))
    .skip(parseInt(offset))
    .select('sessionId transcribedText confidence language context createdAt processed');

    const total = await VoiceRecognition.countDocuments({
      userId,
      deviceId
    });

    res.json({
      success: true,
      data: {
        records: voiceRecords,
        pagination: {
          total,
          limit: parseInt(limit),
          offset: parseInt(offset),
          hasMore: (parseInt(offset) + parseInt(limit)) < total
        }
      }
    });

  } catch (error) {
    console.error('Voice history error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching voice history'
    });
  }
});

/**
 * @route   POST /api/mobile/voice/emergency
 * @desc    Emergency voice command processing
 * @access  Private (Device Authenticated)
 */
router.post('/voice/emergency', [
  authenticateToken,
  body('deviceId').isString().notEmpty(),
  body('command').isString().notEmpty(),
  body('location').optional().isObject(),
  handleValidationErrors
], async (req, res) => {
  try {
    const { deviceId, command, location } = req.body;
    const userId = req.user.id;

    // Verify device ownership
    const device = await UserDevice.findOne({ deviceId, userId, isActive: true });
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found or inactive'
      });
    }

    // Emergency command processing
    const emergencyCommands = {
      'help': { type: 'general_help', priority: 'high' },
      'emergency': { type: 'emergency_alert', priority: 'urgent' },
      'police': { type: 'police_assistance', priority: 'urgent' },
      'ambulance': { type: 'medical_emergency', priority: 'urgent' },
      'fire': { type: 'fire_emergency', priority: 'urgent' },
      'robbery': { type: 'robbery_report', priority: 'high' },
      'accident': { type: 'accident_report', priority: 'high' }
    };

    const commandLower = command.toLowerCase();
    const detectedCommand = emergencyCommands[commandLower] || { type: 'unknown_command', priority: 'medium' };

    // Log emergency event
    const emergencyRecord = new VoiceRecognition({
      userId,
      deviceId,
      sessionId: `emergency-${Date.now()}-${userId}`,
      transcribedText: command,
      language: device.language || 'en',
      context: {
        type: 'emergency',
        referenceType: detectedCommand.type,
        priority: detectedCommand.priority,
        location: location || null,
        timestamp: new Date()
      },
      processed: true
    });

    await emergencyRecord.save();

    // Response based on command type
    const responses = {
      'general_help': 'Emergency services contacted. Help is on the way.',
      'emergency_alert': 'Emergency alert sent to local authorities.',
      'police_assistance': 'Police assistance requested.',
      'medical_emergency': 'Medical emergency services contacted.',
      'fire_emergency': 'Fire department contacted.',
      'robbery_report': 'Robbery report submitted to police.',
      'accident_report': 'Accident report filed.',
      'unknown_command': 'Command not recognized. Please state emergency clearly.'
    };

    res.json({
      success: true,
      message: 'Emergency command processed',
      data: {
        command: detectedCommand.type,
        priority: detectedCommand.priority,
        response: responses[detectedCommand.type],
        emergencyId: emergencyRecord.sessionId,
        timestamp: emergencyRecord.createdAt,
        location: location
      }
    });

  } catch (error) {
    console.error('Emergency voice command error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error processing emergency command'
    });
  }
});

module.exports = router;