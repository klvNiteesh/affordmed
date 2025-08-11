const mongoose = require('mongoose');

const ClickSchema = new mongoose.Schema({
  ts: { type: Date, default: Date.now },
  referrer: String,
  country: String
});

const UrlSchema = new mongoose.Schema({
  longUrl: { type: String, required: true },
  shortcode: { type: String, required: true, unique: true },
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date },
  clicks: { type: Number, default: 0 },
  clickData: [ClickSchema]
});

module.exports = mongoose.model('Url', UrlSchema);