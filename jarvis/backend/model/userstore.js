// userstore.js
const { log } = require('../util/logger.js');
const mongodb = require('model/mongodb.js');
const Password = require('model/password.js');
const User = require('model/user.js');
const { logEnum } = require('../util/constants.js');

class UserStore {

	constructor(sqldb) {
		this.sqldb = sqldb;
	}

	localLogin(req, username, password, userCallback) {
		log(logEnum.info, "Login - query DB");

		let orgName = req.params.preset || req.body['organization'];

		// look up the organization by name or short code
		this.sqldb.findOrganization(orgName, (org) => {
			if (!org || !org.org_id) {
				userCallback("org", null);
				return;
			}

			// look up the account by name and org_id
			this.sqldb.findLoginByAccountName(username, org.org_id, (login) => {
				if (!login || !login.login_password || !login.user_id) {
					userCallback("account", null);
					return;
				}

				// compare the hashed passwords
				Password.compare(password, login.login_password,
					(err, pass) => {
						if (err) {
							log(logEnum.error, "Password BCrypt Error " + err);
						}

						if (pass) {
							userCallback(null, new User(this.sqldb, login.user_id, org.org_id));
							return;
						} else {
							log(logEnum.warn, "Login - Invalid password");
							userCallback("password", null);
							return;
						}
					});
			})
		});
	}

	registerUser(params, callback) {
		const { userName, password, orgId, projectId, accountType, currentUserId, userEmail, firstName, lastName, phoneNumber } = params;

		if (!params || !userName || !password || !orgId || !projectId) {
			callback("Missing parameters", null);
			return;
		}

		Password.hash(password, (err, passwordHash) => {
			if (err || !passwordHash) {
				log(logEnum.error, "Error hashing password");
				callback(err, null);
				return;
			}

			this.sqldb.createOrganizationAccount(userName, passwordHash, orgId, projectId, accountType, currentUserId, userEmail, firstName, lastName, phoneNumber, (record) => {
				// failed to add user
				if (!record) {
					callback("insert login user failed", null);
					return;
				}

				// couldn't find the user we just added
				if (!record.user_id) {
					callback("error retrieving login", null);
					return;
				}

				// create a user object
				let user = new User(this.sqldb, record.user_id, orgId);

				// commit workspace to mongodb
				let workspace = user.getWorkspace();
				workspace.createEmptyWorkspace((err, result) => {
					if (err) {
						log(logEnum.error, "creating workspace for user failed: " + err);
						// We have an error, but we also have a user.
						callback(err, user);
					} else {
						callback(null, user);
					}
				});
			});
		})

	}

	serialize(user, cb) {
		return cb(null, user ? user.uidString() : false);
	}

	deserialize(uid, cb) {
		return cb(null, uid ? new User(this.sqldb, uid) : false);
	}
}

function configureUserStore(sqldb) {
	return new UserStore(sqldb);
}

module.exports = configureUserStore;
