const Url = require('../models/Url');
const crypto = require('crypto');

function generateShortcode(len = 6) {
  return crypto.randomBytes(Math.ceil(len/2)).toString('hex').slice(0,len);
}

async function ensureUniqueShortcode(preferred) {
  if (preferred) {
    // check valid chars
    if (!/^[a-zA-Z0-9_-]{3,20}$/.test(preferred)) throw new Error('Invalid shortcode');
    const exists = await Url.findOne({ shortcode: preferred });
    if (!exists) return preferred;
    throw new Error('Shortcode already exists');
  }

  // auto-generate and retry
  for (let i=0;i<5;i++){
    const s = generateShortcode(6+i);
    const exists = await Url.findOne({ shortcode: s });
    if (!exists) return s;
  }
  throw new Error('Could not generate unique shortcode');
}

exports.createShort = async (req, res) => {
  try{
    const { longUrl, validityMinutes, shortcode } = req.body;
    if (!/^https?:\/\/.+/.test(longUrl)) return res.status(400).json({ error: 'Invalid URL' });

    const code = await ensureUniqueShortcode(shortcode);
    const createdAt = new Date();
    const expiresAt = validityMinutes
      ? new Date(createdAt.getTime() + validityMinutes*60000)
      : new Date(createdAt.getTime() + 30*60000); // default 30 minutes

    const doc = new Url({ longUrl, shortcode: code, createdAt, expiresAt });
    await doc.save();
    res.json({ shortcode: code, longUrl: doc.longUrl, expiresAt: doc.expiresAt, createdAt: doc.createdAt });
  }catch(err){
    res.status(400).json({ error: err.message });
  }
};

exports.getStats = async (req, res) => {
  const list = await Url.find().sort({ createdAt: -1 }).lean();
  res.json(list);
};

exports.redirect = async (req, res) => {
  try{
    const { code } = req.params;
    const doc = await Url.findOne({ shortcode: code });
    if (!doc) return res.status(404).send('Not found');
    if (doc.expiresAt && doc.expiresAt < new Date()) return res.status(410).send('Expired');

    // increment click
    doc.clicks += 1;
    doc.clickData.push({ referrer: req.get('referer') || null, country: null });
    await doc.save();
    res.redirect(doc.longUrl);
  }catch(err){
    res.status(500).send('Server error');
  }
};