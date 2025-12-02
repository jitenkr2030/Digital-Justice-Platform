// Module 8: Judicial Order Tokenization
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body } = require('express-validator');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Access denied' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

router.post('/create', auth, [
  body('caseId').notEmpty(),
  body('orderType').isIn(['BAILABLE', 'NON_BAILABLE', 'INTERIM', 'FINAL', 'ADJOURNMENT']),
  body('orderText').notEmpty(),
  body('effectiveDate').isISO8601()
], async (req, res) => {
  try {
    const orderData = {
      ...req.body,
      orderId: `ORDER-${Date.now()}`,
      judgeId: req.user.id,
      judgeName: req.user.name,
      createdAt: new Date(),
      status: 'ISSUED'
    };
    
    res.json({ success: true, order: orderData });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/case/:caseId', auth, async (req, res) => {
  const orders = [
    { orderId: 'ORDER-001', orderType: 'BAILABLE', status: 'ISSUED', effectiveDate: '2025-11-20' },
    { orderId: 'ORDER-002', orderType: 'INTERIM', status: 'ACTIVE', effectiveDate: '2025-11-21' }
  ];
  res.json({ success: true, orders });
});

router.put('/:orderId/status', auth, [
  body('status').isIn(['ISSUED', 'ACTIVE', 'EXPIRED', 'CANCELLED'])
], async (req, res) => {
  const { orderId } = req.params;
  const { status } = req.body;
  
  res.json({ success: true, message: 'Order status updated', orderId, newStatus: status });
});

module.exports = router;