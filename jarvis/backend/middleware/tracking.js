// tracking.js

const { log } = require('../util/logger.js');
const { logEnum } = require('../util/constants.js');

// trach all api request
function tracking(req, res, next) {
	var logmsg = ("hit:" + (req.isAuthenticated() ? " signed in" : " signed out"));
	log(logEnum.info, logmsg, req, res);
	next();
}

module.exports = tracking;
