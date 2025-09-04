// pytoolbox.js
const { log } = require('../util/logger.js');
const bytesToUuid = require('util/bytesToUuid.js');
const uuidToBytes = require('../util/uuidToBytes.js');
const Workspace = require('model/workspace.js');
const { logEnum, functions } = require('../util/constants.js');
const getAccountPermissions = require('../util/getAccountPermissions.js');

class PyToolbox {
	constructor(sqldb) {
		this.sqldb = sqldb;
	}

	uidString() {
		return this.uid;
	}

	uidBinary() {
		return uuidToBytes(this.uid);
	}


	// get Python toolbox colors
	listPythonToolboxColors(callback) {
		this.sqldb.listPyToolboxColors(record => {
			if (record.length > 0) {
				callback(null, { error: false, message: 'Python toolbox colors found successfully', data: record });
			} else {
				callback({ error: true, message: record }, null);
			}
		});		
	}

	// get Python toolbox drawers
	listPythonToolDrawers(callback) {
		this.sqldb.listPyToolDrawers(record => {
			if (record.length > 0) {
				callback(null, { error: false, message: 'Python toolbox drawers found successfully', data: record });
			} else {
				callback({ error: true, message: record }, null);
			}
		});		
	}
	

	// get Python toolbox contents
	// combined function of DrawerContents along with the RefCode
	listPythonRefContents(callback) {
		this.sqldb.listPyRefContents(record => {
			if (record.length > 0) {
				callback(null, { error: false, message: 'Python toolbox drawers found successfully', data: record });
			} else {
				callback({ error: true, message: record }, null);
			}
		});		
	}

}


module.exports = PyToolbox;
