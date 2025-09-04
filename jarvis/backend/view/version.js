// version.js
const { log } = require('../util/logger.js');
const express = require('express');
const env = require('util/env.js');
const path = require('path');

var router = express.Router();

// retrieve the latest commit hash
router.get('/version', function (req, res) 
{
	res.sendFile(path.resolve(env.STATIC_ASSET_PATH, 'version.txt'));
	return;
});

module.exports = router;
