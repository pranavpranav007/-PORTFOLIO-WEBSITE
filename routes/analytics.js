const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const PageView = require('../models/PageView');

// @route   POST /api/analytics/view
// @desc    Increment the total page view counter
// @access  Public
router.post('/view', async (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ success: false, message: 'Database offline' });
  }
  try {
    const result = await PageView.findOneAndUpdate(
      { key: 'total_views' },
      { $inc: { count: 1 } },
      { upsert: true, new: true }
    );
    res.json({ success: true, views: result.count });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/analytics/views
// @desc    Retrieve the current total page view count
// @access  Public
router.get('/views', async (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ success: false, message: 'Database offline' });
  }
  try {
    const result = await PageView.findOne({ key: 'total_views' });
    res.json({ success: true, views: result ? result.count : 0 });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
