const mongoose = require('mongoose');

const PageViewSchema = new mongoose.Schema({
  key: {
    type: String,
    default: 'total_views',
    unique: true
  },
  count: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('PageView', PageViewSchema);
