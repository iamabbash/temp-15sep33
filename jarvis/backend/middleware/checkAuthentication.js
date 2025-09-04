// checkAuthentication.js
const { log } = require('../util/logger.js');
const { logEnum } = require('../util/constants.js');

function checkAuthentication(req, res, next) {
	if (req.isAuthenticated()) {
		return next();
	} else {
		log(logEnum.error, "Failed sign in check", req, res);
		res.redirect('/');
	}
}

module.exports = checkAuthentication;
