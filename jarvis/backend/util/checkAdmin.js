// checkAdmin.js
const getAccountPermissions = require('./getAccountPermissions');
const { functions } = require('./constants.js');

const checkAdmin = async (sqldb, req, callback) => {
	if (req.isAuthenticated()) {
		// get account permissions
		const accountPermissions = await getAccountPermissions(sqldb, req.user.uid);

		// check if admin permissions exists
		if (accountPermissions.includes(functions.view_admin_panel) ||
			accountPermissions.includes(functions.view_admin_panel_for_own_organization)) {
			callback(true);
		} else {
			callback(false);
		}
	} else {
		callback(false);
	}
}

module.exports = checkAdmin;