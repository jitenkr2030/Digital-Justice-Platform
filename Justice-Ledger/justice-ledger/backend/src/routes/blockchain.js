// Blockchain Routes
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Access denied' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default-secret');
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

router.get('/network/status', auth, async (req, res) => {
  const status = {
    network: 'JUSTICELEDGER-FABRIC',
    status: 'ACTIVE',
    peers: 4,
    channels: 2,
    blocks: 15420,
    transactions: 89650,
    lastBlockTime: '2025-11-21 19:20:00'
  };
  res.json({ success: true, status });
});

router.post('/transaction', auth, async (req, res) => {
  const txData = {
    txId: `TX-${Date.now()}`,
    ...req.body,
    submittedBy: req.user.name,
    timestamp: new Date(),
    status: 'SUBMITTED'
  };
  res.json({ success: true, transaction: txData });
});

router.get('/transaction/:txId', auth, async (req, res) => {
  const transaction = {
    txId: req.params.txId,
    type: 'EVIDENCE_TOKEN',
    timestamp: '2025-11-21 19:15:00',
    blockNumber: 15420,
    status: 'CONFIRMED',
    confirmations: 12
  };
  res.json({ success: true, transaction });
});

router.get('/blocks/:blockNumber', auth, async (req, res) => {
  const block = {
    blockNumber: req.params.blockNumber,
    hash: '0x1a2b3c4d5e6f...',
    previousHash: '0x9f8e7d6c5b4a...',
    transactions: 25,
    timestamp: '2025-11-21 19:20:00',
    size: '2.3 KB'
  };
  res.json({ success: true, block });
});

module.exports = router;