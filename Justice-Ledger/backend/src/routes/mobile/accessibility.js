const express = require('express');
const { body, param, validationResult } = require('express-validator');
const { AccessibilitySettings, UserDevice } = require('../models/MobileApplications');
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
 * @route   GET /api/mobile/accessibility/languages
 * @desc    Get supported languages for the app
 * @access  Public
 */
router.get('/accessibility/languages', (req, res) => {
  const supportedLanguages = {
    primary: [
      {
        code: 'en',
        name: 'English',
        nativeName: 'English',
        rtl: false,
        supported: true,
        completion: 100
      },
      {
        code: 'hi',
        name: 'Hindi',
        nativeName: 'हिन्दी',
        rtl: false,
        supported: true,
        completion: 95
      },
      {
        code: 'bn',
        name: 'Bengali',
        nativeName: 'বাংলা',
        rtl: false,
        supported: true,
        completion: 90
      },
      {
        code: 'ta',
        name: 'Tamil',
        nativeName: 'தமிழ்',
        rtl: false,
        supported: true,
        completion: 95
      },
      {
        code: 'te',
        name: 'Telugu',
        nativeName: 'తెలుగు',
        rtl: false,
        supported: true,
        completion: 90
      },
      {
        code: 'mr',
        name: 'Marathi',
        nativeName: 'मराठी',
        rtl: false,
        supported: true,
        completion: 85
      },
      {
        code: 'gu',
        name: 'Gujarati',
        nativeName: 'ગુજરાતી',
        rtl: false,
        supported: true,
        completion: 85
      }
    ],
    additional: [
      { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', rtl: false, supported: true, completion: 80 },
      { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', rtl: false, supported: true, completion: 80 },
      { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', rtl: false, supported: true, completion: 75 },
      { code: 'ur', name: 'Urdu', nativeName: 'اردو', rtl: true, supported: true, completion: 75 },
      { code: 'or', name: 'Odia', nativeName: 'ଓଡିଆ', rtl: false, supported: true, completion: 70 },
      { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া', rtl: false, supported: true, completion: 70 },
      { code: 'ne', name: 'Nepali', nativeName: 'नेपाली', rtl: false, supported: true, completion: 70 },
      { code: 'sa', name: 'Sanskrit', nativeName: 'संस्कृत', rtl: false, supported: true, completion: 65 }
    ],
    international: [
      { code: 'es', name: 'Spanish', nativeName: 'Español', rtl: false, supported: true, completion: 60 },
      { code: 'fr', name: 'French', nativeName: 'Français', rtl: false, supported: true, completion: 60 },
      { code: 'de', name: 'German', nativeName: 'Deutsch', rtl: false, supported: true, completion: 50 },
      { code: 'zh', name: 'Chinese', nativeName: '中文', rtl: false, supported: true, completion: 50 },
      { code: 'ar', name: 'Arabic', nativeName: 'العربية', rtl: true, supported: true, completion: 45 }
    ]
  };

  res.json({
    success: true,
    data: supportedLanguages
  });
});

/**
 * @route   POST /api/mobile/accessibility/settings
 * @desc    Update accessibility settings for user
 * @access  Private (Device Authenticated)
 */
router.post('/accessibility/settings', [
  authenticateToken,
  body('deviceId').isString().notEmpty(),
  body('settings').isObject(),
  handleValidationErrors
], async (req, res) => {
  try {
    const { deviceId, settings } = req.body;
    const userId = req.user.id;

    // Verify device ownership
    const device = await UserDevice.findOne({ deviceId, userId, isActive: true });
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found or inactive'
      });
    }

    // Validate accessibility settings
    const validatedSettings = validateAccessibilitySettings(settings);

    // Find or create accessibility settings record
    let accessibilitySettings = await AccessibilitySettings.findOne({
      userId,
      deviceId
    });

    if (accessibilitySettings) {
      // Update existing settings
      accessibilitySettings.settings = { ...accessibilitySettings.settings, ...validatedSettings };
      accessibilitySettings.updatedAt = new Date();
    } else {
      // Create new settings record
      accessibilitySettings = new AccessibilitySettings({
        userId,
        deviceId,
        settings: validatedSettings
      });
    }

    await accessibilitySettings.save();

    // Update device language if changed
    if (validatedSettings.language && validatedSettings.language !== device.language) {
      device.language = validatedSettings.language;
      await device.save();
    }

    // Update device accessibility flags
    device.accessibility = {
      largeText: validatedSettings.fontSize !== 'normal',
      screenReader: validatedSettings.screenReader,
      voiceNavigation: validatedSettings.voiceNavigation
    };
    await device.save();

    res.json({
      success: true,
      message: 'Accessibility settings updated successfully',
      data: {
        settings: accessibilitySettings.settings,
        complianceLevel: accessibilitySettings.wcagCompliance.level
      }
    });

  } catch (error) {
    console.error('Accessibility settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating accessibility settings'
    });
  }
});

// Helper function to validate accessibility settings
function validateAccessibilitySettings(settings) {
  const validated = {};

  // Language validation
  if (settings.language) {
    const supportedLanguages = ['en', 'hi', 'bn', 'ta', 'te', 'mr', 'gu', 'kn', 'ml', 'pa', 'ur', 'or', 'as', 'ne', 'sa', 'es', 'fr', 'de', 'zh', 'ar'];
    if (supportedLanguages.includes(settings.language)) {
      validated.language = settings.language;
    }
  }

  // Font size validation
  if (settings.fontSize) {
    const validSizes = ['small', 'normal', 'large', 'extra_large'];
    if (validSizes.includes(settings.fontSize)) {
      validated.fontSize = settings.fontSize;
    }
  }

  // Boolean settings
  const booleanSettings = ['highContrast', 'screenReader', 'voiceNavigation', 'hapticFeedback', 'reducedMotion', 'captionedVideos', 'audioDescriptions'];
  booleanSettings.forEach(setting => {
    if (typeof settings[setting] === 'boolean') {
      validated[setting] = settings[setting];
    }
  });

  // Color blind support validation
  if (settings.colorBlindSupport) {
    const validTypes = ['none', 'protanopia', 'deuteranopia', 'tritanopia'];
    if (validTypes.includes(settings.colorBlindSupport)) {
      validated.colorBlindSupport = settings.colorBlindSupport;
    }
  }

  return validated;
}

/**
 * @route   GET /api/mobile/accessibility/settings/:deviceId
 * @desc    Get current accessibility settings for device
 * @access  Private
 */
router.get('/accessibility/settings/:deviceId', [
  authenticateToken,
  param('deviceId').isString().notEmpty(),
  handleValidationErrors
], async (req, res) => {
  try {
    const { deviceId } = req.params;
    const userId = req.user.id;

    // Verify device ownership
    const device = await UserDevice.findOne({ deviceId, userId, isActive: true });
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found or inactive'
      });
    }

    // Get accessibility settings
    const accessibilitySettings = await AccessibilitySettings.findOne({
      userId,
      deviceId
    });

    const defaultSettings = {
      language: device.language || 'en',
      fontSize: 'normal',
      highContrast: false,
      screenReader: false,
      voiceNavigation: false,
      hapticFeedback: true,
      colorBlindSupport: 'none',
      reducedMotion: false,
      captionedVideos: true,
      audioDescriptions: false
    };

    const currentSettings = accessibilitySettings ? 
      { ...defaultSettings, ...accessibilitySettings.settings } : 
      defaultSettings;

    res.json({
      success: true,
      data: {
        settings: currentSettings,
        deviceAccessibility: device.accessibility,
        wcagCompliance: accessibilitySettings ? accessibilitySettings.wcagCompliance : {
          level: 'AA',
          lastAudit: null,
          issues: [],
          recommendations: []
        }
      }
    });

  } catch (error) {
    console.error('Get accessibility settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching accessibility settings'
    });
  }
});

/**
 * @route   GET /api/mobile/accessibility/translate
 * @desc    Get translation for accessibility text
 * @access  Private
 */
router.get('/accessibility/translate', [
  authenticateToken,
  body('text').isString().notEmpty(),
  body('targetLanguage').isString().notEmpty(),
  body('context').optional().isString(),
  handleValidationErrors
], async (req, res) => {
  try {
    const { text, targetLanguage, context } = req.body;
    const userId = req.user.id;

    // Validate target language
    const supportedLanguages = ['en', 'hi', 'bn', 'ta', 'te', 'mr', 'gu', 'kn', 'ml', 'pa', 'ur', 'or', 'as', 'ne', 'sa', 'es', 'fr', 'de', 'zh', 'ar'];
    if (!supportedLanguages.includes(targetLanguage)) {
      return res.status(400).json({
        success: false,
        message: 'Target language not supported'
      });
    }

    // Simulate translation (in production, use proper translation service)
    const translation = generateMockTranslation(text, targetLanguage, context);

    res.json({
      success: true,
      data: {
        originalText: text,
        translatedText: translation.text,
        sourceLanguage: 'en',
        targetLanguage,
        confidence: translation.confidence,
        context
      }
    });

  } catch (error) {
    console.error('Translation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during translation'
    });
  }
});

// Helper function to generate mock translations
function generateMockTranslation(text, targetLanguage, context) {
  // In production, integrate with services like Google Translate, Azure Translator, or AWS Translate
  const translations = {
    'hi': {
      'Case Status': 'मामले की स्थिति',
      'New Case': 'नया मामला',
      'Evidence': 'साक्ष्य',
      'Court Date': 'अदालत की तारीख'
    },
    'bn': {
      'Case Status': 'মামলার অবস্থা',
      'New Case': 'নতুন মামলা',
      'Evidence': 'প্রমাণ',
      'Court Date': 'আদালতের তারিখ'
    },
    'ta': {
      'Case Status': 'வழக்கின் நிலை',
      'New Case': 'புதிய வழக்கு',
      'Evidence': 'சான்றுகள்',
      'Court Date': 'நீதிமன்ற தேதி'
    },
    'te': {
      'Case Status': 'కేస్ స్థితి',
      'New Case': 'కొత్త కేసు',
      'Evidence': 'ఆధారాలు',
      'Court Date': 'కోర్టు తేదీ'
    }
  };

  const languageTranslations = translations[targetLanguage] || {};
  const translatedText = languageTranslations[text] || `[${targetLanguage}: ${text}]`;
  
  return {
    text: translatedText,
    confidence: 0.85 + Math.random() * 0.1
  };
}

/**
 * @route   GET /api/mobile/accessibility/tts-voices
 * @desc    Get available text-to-speech voices
 * @access  Private
 */
router.get('/accessibility/tts-voices', [
  authenticateToken,
  body('language').optional().isString(),
  handleValidationErrors
], async (req, res) => {
  try {
    const { language } = req.query;
    const userId = req.user.id;

    const availableVoices = {
      'en': [
        { id: 'en-us-male', name: 'English (US) Male', gender: 'male', language: 'en-US' },
        { id: 'en-us-female', name: 'English (US) Female', gender: 'female', language: 'en-US' },
        { id: 'en-in-male', name: 'English (India) Male', gender: 'male', language: 'en-IN' },
        { id: 'en-in-female', name: 'English (India) Female', gender: 'female', language: 'en-IN' }
      ],
      'hi': [
        { id: 'hi-in-male', name: 'हिंदी (भारत) पुरुष', gender: 'male', language: 'hi-IN' },
        { id: 'hi-in-female', name: 'हिंदी (भारत) महिला', gender: 'female', language: 'hi-IN' },
        { id: 'hi-in-child', name: 'हिंदी (भारत) बालक', gender: 'child', language: 'hi-IN' }
      ],
      'bn': [
        { id: 'bn-in-male', name: 'বাংলা (ভারত) পুরুষ', gender: 'male', language: 'bn-IN' },
        { id: 'bn-in-female', name: 'বাংলা (ভারত) মহিলা', gender: 'female', language: 'bn-IN' }
      ],
      'ta': [
        { id: 'ta-in-male', name: 'தமிழ் (இந்தியா) ஆண்', gender: 'male', language: 'ta-IN' },
        { id: 'ta-in-female', name: 'தமிழ் (இந்தியா) பெண்', gender: 'female', language: 'ta-IN' }
      ]
    };

    let voices = availableVoices;
    if (language && availableVoices[language]) {
      voices = { [language]: availableVoices[language] };
    }

    res.json({
      success: true,
      data: {
        voices,
        totalVoices: Object.values(availableVoices).flat().length,
        supportedLanguages: Object.keys(availableVoices)
      }
    });

  } catch (error) {
    console.error('TTS voices error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching TTS voices'
    });
  }
});

/**
 * @route   POST /api/mobile/accessibility/wcag-audit
 * @desc    Perform WCAG compliance audit
 * @access  Private (Admin only)
 */
router.post('/accessibility/wcag-audit', [
  authenticateToken,
  body('deviceId').isString().notEmpty(),
  body('component').isString().notEmpty(),
  handleValidationErrors
], async (req, res) => {
  try {
    const { deviceId, component } = req.body;
    const userId = req.user.id;

    // Check if user has admin permissions
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions for WCAG audit'
      });
    }

    // Verify device ownership
    const device = await UserDevice.findOne({ deviceId, userId, isActive: true });
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found or inactive'
      });
    }

    // Perform WCAG audit simulation
    const auditResults = performWcagAudit(component);

    // Update accessibility settings with audit results
    let accessibilitySettings = await AccessibilitySettings.findOne({
      userId,
      deviceId
    });

    if (accessibilitySettings) {
      accessibilitySettings.wcagCompliance = {
        level: auditResults.complianceLevel,
        lastAudit: new Date(),
        issues: auditResults.issues,
        recommendations: auditResults.recommendations
      };
      accessibilitySettings.updatedAt = new Date();
      await accessibilitySettings.save();
    }

    res.json({
      success: true,
      message: 'WCAG audit completed',
      data: auditResults
    });

  } catch (error) {
    console.error('WCAG audit error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during WCAG audit'
    });
  }
});

// Helper function to perform WCAG audit
function performWcagAudit(component) {
  // Simulate WCAG audit results
  const commonIssues = [
    'Missing alt text for images',
    'Insufficient color contrast ratio',
    'Missing form labels',
    'Keyboard navigation not working'
  ];

  const recommendations = [
    'Add alt attributes to all images',
    'Increase color contrast to meet AA standards',
    'Associate labels with form controls',
    'Ensure all interactive elements are keyboard accessible',
    'Provide screen reader announcements for dynamic content'
  ];

  return {
    component,
    complianceLevel: Math.random() > 0.3 ? 'AA' : 'A',
    score: Math.floor(Math.random() * 30) + 70, // Score between 70-100
    issues: commonIssues.slice(0, Math.floor(Math.random() * 3) + 1),
    recommendations: recommendations,
    timestamp: new Date()
  };
}

/**
 * @route   GET /api/mobile/accessibility/keyboard-shortcuts
 * @desc    Get available keyboard shortcuts for accessibility
 * @access  Private
 */
router.get('/accessibility/keyboard-shortcuts', authenticateToken, (req, res) => {
  const keyboardShortcuts = {
    navigation: [
      { key: 'Tab', description: 'Move to next focusable element' },
      { key: 'Shift+Tab', description: 'Move to previous focusable element' },
      { key: 'Enter', description: 'Activate focused button or link' },
      { key: 'Space', description: 'Toggle checkbox or activate button' },
      { key: 'Escape', description: 'Close modal or cancel operation' }
    ],
    screenReader: [
      { key: 'Ctrl+Alt+H', description: 'Go to main heading' },
      { key: 'Ctrl+Alt+L', description: 'Read current line' },
      { key: 'Ctrl+Alt+P', description: 'Read from current position' },
      { key: 'Ctrl+Alt+N', description: 'Read next line' },
      { key: 'Ctrl+Alt+B', description: 'Read previous line' }
    ],
    zoom: [
      { key: 'Ctrl+Plus', description: 'Zoom in' },
      { key: 'Ctrl+Minus', description: 'Zoom out' },
      { key: 'Ctrl+0', description: 'Reset zoom to default' }
    ],
    accessibility: [
      { key: 'Ctrl+Alt+S', description: 'Toggle high contrast mode' },
      { key: 'Ctrl+Alt+T', description: 'Toggle text-to-speech' },
      { key: 'Ctrl+Alt+K', description: 'Keyboard shortcuts help' }
    ]
  };

  res.json({
    success: true,
    data: keyboardShortcuts
  });
});

/**
 * @route   POST /api/mobile/accessibility/feedback
 * @desc    Submit accessibility feedback
 * @access  Private
 */
router.post('/accessibility/feedback', [
  authenticateToken,
  body('deviceId').isString().notEmpty(),
  body('category').isIn(['screen_reader', 'keyboard_navigation', 'visual', 'cognitive', 'motor', 'other']),
  body('description').isString().notEmpty(),
  body('severity').isIn(['low', 'medium', 'high']),
  body('component').optional().isString(),
  handleValidationErrors
], async (req, res) => {
  try {
    const { deviceId, category, description, severity, component } = req.body;
    const userId = req.user.id;

    // Verify device ownership
    const device = await UserDevice.findOne({ deviceId, userId, isActive: true });
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found or inactive'
      });
    }

    // Create feedback record (you'd create a Feedback model for this)
    // For now, return success response
    const feedbackId = `feedback-${Date.now()}-${userId}`;

    res.json({
      success: true,
      message: 'Accessibility feedback submitted successfully',
      data: {
        feedbackId,
        category,
        severity,
        component: component || 'general',
        timestamp: new Date(),
        status: 'submitted'
      }
    });

  } catch (error) {
    console.error('Accessibility feedback error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error submitting accessibility feedback'
    });
  }
});

module.exports = router;