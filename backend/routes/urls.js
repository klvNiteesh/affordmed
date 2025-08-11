const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/urlController');

router.post('/create', ctrl.createShort);
router.get('/stats', ctrl.getStats);
router.get('/r/:code', ctrl.redirect);

module.exports = router;