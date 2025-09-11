const router = require('express').Router();
const { isShorten, getOriginalUrl } = require('../controller/urlController');

// POST /shorten
router.post('/shorten', isShorten);

// GET /:shortCode
router.get('/:shortCode', getOriginalUrl);

module.exports = router;