/**
 * JUSTICELEDGER OS - Production Backend Server
 * World's First Complete Blockchain + AI Justice Platform
 * Author: MiniMax Agent
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');
const socketIo = require('socket.io');
const http = require('http');
const winston = require('winston');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: { origin: "*", methods: ["GET", "POST"] }
});

// Winston Logger Configuration
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    new winston.transports.Console()
  ]
});

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URLS?.split(',') || ['http://localhost:3000'],
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Database Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/justice-ledger', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  logger.info('📊 Connected to MongoDB');
}).catch((error) => {
  logger.error('❌ MongoDB connection error:', error);
});

// Request Logging
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path} - ${req.ip}`);
  next();
});

// API Routes - All 35+ Modules (Original 20 + New 15)
const routes = {
  // Original 20 Core Justice Modules
  // Module 1: Tokenized Court Evidence System (EviChain)
  evidence: require('./routes/evidence'),
  
  // Module 2: Police FIR & Case Tokenization
  fir: require('./routes/fir'),
  
  // Module 3: Crime Scene Token Module
  crimeScene: require('./routes/crime-scene'),
  
  // Module 4: Forensic Lab Token Module
  forensic: require('./routes/forensic'),
  
  // Module 5: Police Investigation Ledger
  investigation: require('./routes/investigation'),
  
  // Module 6: Court Proceedings Ledger
  proceedings: require('./routes/proceedings'),
  
  // Module 7: Lawyer Access Portal
  lawyer: require('./routes/lawyer'),
  
  // Module 8: Judicial Order Tokenization
  judicial: require('./routes/judicial'),
  
  // Module 9: Digital Warrant System
  warrants: require('./routes/warrants'),
  
  // Module 10: Prison Transfer Ledger
  prison: require('./routes/prison'),
  
  // Module 11: Citizen Crime Portal
  citizen: require('./routes/citizen'),
  
  // Module 12: Criminal Identity Ledger
  identity: require('./routes/identity'),
  
  // Module 13: Digital IPC/CrPC Engine
  law: require('./routes/law'),
  
  // Module 14: Fraud & Quantum Fraud Detection System
  fraud: require('./routes/fraud'),
  
  // Module 15: National Evidence Exchange (NEX)
  nex: require('./routes/nex'),
  
  // Module 16: Judicial AI Copilot
  ai: require('./routes/ai'),
  
  // Module 17: Court Scheduling & AI Traffic System
  scheduling: require('./routes/scheduling'),
  
  // Module 18: E-Discovery & Document Intelligence
  discovery: require('./routes/discovery'),
  
  // Module 19: Integrity & Anti-Corruption Watch
  integrity: require('./routes/integrity'),
  
  // Module 20: National Justice Analytics Dashboard
  analytics: require('./routes/analytics'),

  // New 10 Additional Justice Modules (21-30)
  // Module 21: Cybercrime Unit - Digital Forensics and Cyber Investigation
  cybercrime: require('./routes/cybercrime'),
  
  // Module 22: Financial Crimes Wing - Money Laundering and Corruption Tracking
  financialCrimes: require('./routes/financial-crimes'),
  
  // Module 23: Victim Support Portal - Trauma Counseling and Witness Protection
  victimSupport: require('./routes/victim-support'),
  
  // Module 24: Juvenile Justice Module - Special Procedures for Minors
  juvenileJustice: require('./routes/juvenile-justice'),
  
  // Module 25: Environmental Crimes - Pollution and Wildlife Crime Tracking
  environmentalCrimes: require('./routes/environmental-crimes'),
  
  // Module 26: Terrorism Investigation - National Security Case Management
  terrorism: require('./routes/terrorism'),
  
  // Module 27: Human Rights Violations - International Human Rights Law Compliance
  humanRights: require('./routes/human-rights'),
  
  // Module 28: Consumer Disputes - Consumer Court Case Management
  consumerDisputes: require('./routes/consumer-disputes'),
  
  // Module 29: Corporate Governance - Corporate Fraud and Regulatory Compliance
  corporateGovernance: require('./routes/corporate-governance'),
  
  // Module 30: Intellectual Property - Patent and Trademark Infringement
  intellectualProperty: require('./routes/intellectual-property'),

  // New 5 Specialized Service Modules (31-35)
  // Module 31: Video Conferencing - Virtual Courtrooms and Depositions
  videoConferencing: require('./routes/video-conferencing'),
  
  // Module 32: Digital Signatures - Legal Document Authentication
  digitalSignatures: require('./routes/digital-signatures'),
  
  // Module 33: Electronic Seals - Tamper-Evident Document Marking
  electronicSeals: require('./routes/electronic-seals'),
  
  // Module 34: Blockchain Notarization - Immutable Document Timestamps
  blockchainNotarization: require('./routes/blockchain-notarization'),
  
  // Module 35: Smart Witness Protection - AI-Powered Anonymity Management
  smartWitnessProtection: require('./routes/smart-witness-protection'),
  
  // System Routes
  auth: require('./routes/auth'),
  blockchain: require('./routes/blockchain'),
  system: require('./routes/system')
};

// Mount all routes
Object.keys(routes).forEach(key => {
  if (routes[key]) {
    app.use(`/api/v1/${key}`, routes[key]);
    logger.info(`📡 Loaded ${key.toUpperCase()} module routes`);
  }
});

// WebSocket connections for real-time updates
io.on('connection', (socket) => {
  logger.info(`🔗 Client connected: ${socket.id}`);
  
  socket.on('join-case', (caseId) => {
    socket.join(`case-${caseId}`);
    logger.info(`📱 Client ${socket.id} joined case ${caseId}`);
  });
  
  socket.on('disconnect', () => {
    logger.info(`🔌 Client disconnected: ${socket.id}`);
  });
});

// Health Check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    modules: Object.keys(routes).length,
    uptime: process.uptime()
  });
});

// Blockchain Network Status
app.get('/blockchain/status', async (req, res) => {
  try {
    const blockchainService = require('./services/blockchain');
    const status = await blockchainService.getNetworkStatus();
    res.json(status);
  } catch (error) {
    logger.error('Blockchain status error:', error);
    res.status(500).json({ error: 'Blockchain service unavailable' });
  }
});

// AI Services Health
app.get('/ai/status', async (req, res) => {
  try {
    const aiService = require('./services/ai');
    const status = await aiService.getHealthStatus();
    res.json(status);
  } catch (error) {
    logger.error('AI service status error:', error);
    res.status(500).json({ error: 'AI service unavailable' });
  }
});

// Error Handling
app.use((err, req, res, next) => {
  logger.error(`🚨 Error: ${err.message}`, { stack: err.stack });
  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === 'production' 
      ? 'Something went wrong!' 
      : err.message
  });
});

// 404 Handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Route not found',
    availableEndpoints: '/health, /blockchain/status, /ai/status'
  });
});

// Server Start
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  logger.info(`🚀 JUSTICELEDGER Backend API Server started on port ${PORT}`);
  logger.info(`📊 MongoDB: ${process.env.MONGODB_URI || 'mongodb://localhost:27017/justice-ledger'}`);
  logger.info(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`⏰ Started at: ${new Date().toISOString()}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('🔄 Received SIGTERM, shutting down gracefully');
  server.close(() => {
    mongoose.connection.close();
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('🔄 Received SIGINT, shutting down gracefully');
  server.close(() => {
    mongoose.connection.close();
    process.exit(0);
  });
});

module.exports = app;