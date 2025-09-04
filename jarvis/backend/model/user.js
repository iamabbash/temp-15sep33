// user.js
const { log } = require('../util/logger.js');
const bytesToUuid = require('util/bytesToUuid.js');
const uuidToBytes = require('../util/uuidToBytes.js');
const Workspace = require('../model/workspace.js');
const { logEnum, functions } = require('../util/constants.js');
const getAccountPermissions = require('../util/getAccountPermissions.js');

class User {
	constructor(sqldb, uid, orgId = null) {
		if (typeof uid !== 'string') {
			uid = bytesToUuid(uid);
		}
		this.sqldb = sqldb;
		this.uid = uid;
		this.orgId = orgId;
	}

	uidString() {
		return this.uid;
	}

	uidBinary() {
		return uuidToBytes(this.uid);
	}

	// Finds you a user by username and organization name.
	static getUser(sqldb, username, orgName, callback) {
		sqldb.findOrganization(orgName, (org) => {
			if(!org || !org.org_id) {
				log(logEnum.warn, "null org or org_id");
				callback(null);
			} else {
				sqldb.findLoginByAccountName(username, org.org_id, (user) => {
					if(!user) {
						log(logEnum.error, "null user");
						callback(null);
					} else {
						callback(new User(this.sqldb, bytesToUuid(user.login_id), bytesToUuid(org.org_id)));
					}
				});
			}
		});
	}

	// get logged in user information
	getUserRecord(callback) {
		this.sqldb.findUserById(this.uidBinary(), (user) => {
			if (user) {
				log(logEnum.info, user);
				this.sqldb.studentRegistration(this.uidBinary(), classRecord => {
					// if student code login
					if(classRecord) {
						return callback(null, {
							"user_id": bytesToUuid(user.user_id),
							"user_name": user.user_name,
							"org_name": user.org_name,
							"org_shortcode": user.org_shortcode,
							"orgId": bytesToUuid(user.org_id),
							"project_toolbox": user.project_toolbox,
							"projectId": user.project_id,
							"project_type": user.project_name,
							"prog_lang": user.prog_language,
							"code": user.code,
							"class": classRecord.teacher_class_id,
							"className": classRecord.name,
							"classCode": classRecord.class_code,
							"name": user.name,
							"userEmail": user.user_email,
							"fullName": user.full_name,
							"phoneNumber": user.phone_number,
							"isEmailVerified": user.is_email_verified,
							"isCodeActive": user.is_code_active,
							"firstName": user.first_name,
							"lastName": user.last_name,
							"tinkrUrl": user.url,
							"isToolsAvailable": user.tools_linked ? true : false
						});
					// if account login
					} else {
						return callback(null, {
							"user_id": bytesToUuid(user.user_id),
							"user_name": user.user_name,
							"org_name": user.org_name,
							"org_shortcode": user.org_shortcode,
							"orgId": bytesToUuid(user.org_id),
							"project_toolbox": user.project_toolbox,
							"projectId": user.project_id,
							"project_type": user.project_name,
							"prog_lang": user.prog_language,
							"code": user.code,
							"name": user.name,
							"userEmail": user.user_email,
							"fullName": user.full_name,
							"phoneNumber": user.phone_number,
							"isEmailVerified": user.is_email_verified,
							"isCodeActive": user.is_code_active,
							"firstName": user.first_name,
							"lastName": user.last_name,
							"tinkrUrl": user.url,
							"isToolsAvailable": user.tools_linked ? true : false
						});
					}
				});
			} else {
				return callback('unavailable', null);
			}
		});
	}

	// check for class/ teacher permissions
	async isTeacher() {
		// get account permissions
		const accountPermissions = await getAccountPermissions(this.sqldb, this.uidString());
		return accountPermissions.includes(functions.view_manage_classes);
	}

	// get account type list
	getAccountTypes(callback) {
		this.sqldb.accountTypes(this.uidBinary(), (record) => {
			if(record) {
				return callback(null, record);
			} else {
				return callback('unavailable', null);
			}
		});
	}

	// get class list
	async getClassesForTeacher(callback) {
		const isTeacher = await this.isTeacher();
		if(isTeacher) {
			this.sqldb.getClassesForTeacher(this.uidBinary(), (record) => {
				if(record) {
					callback(null, record);
				} else {
					callback({error: true, message: 'unavailable'}, null);
				}
			});
		} else {
			callback(null, []);
		}
	}

	// rename student
	setCodeUsersName(name, projectCode, currentUserId, callback) {
		this.sqldb.setName(this.uidBinary(), currentUserId, name, projectCode, result => {
			callback(result);
		});
	}

	// get class list
	getClass(classId, callback) {
		this.sqldb.getClassForTeacher(this.uidBinary(), classId, record => {
			if(record && record.length > 0) {
				return callback(record[0]);
			} else {
				return callback(null);
			}
		});
	}

	// get student list
	async releasedOrNewStudentsList(callback) {
		const isTeacher = await this.isTeacher();
		if(isTeacher) {
			this.sqldb.releasedOrNewStudentsList((record) => { 
				if(record) { 
					callback(null, {error: false, message: 'Released or new students list', data:record.data});
				} else { 
					callback(null, {error: false, message: 'All students are joined their class.', data:[]});
				}
			});
		} else {
			callback({error: true, message: 'non-teacher user'}, null);
		}
	}

	// add multiple users into a class with validation
	async addMultipleUsersInClass(classCode, usersArray) {
		// checks if current logged in user has teacher access
		const isTeacher = await this.isTeacher();
		if (isTeacher) {
			// this.uidBinary() - logged in user's loginId added to check access
			const record = await this.sqldb.addMultipleUsersInClass(this.uidBinary(), classCode, usersArray);
			if (record.status) {
				// Check if the result contains validation errors
				if (record.data.validation_errors) {
					throw { error: true, message: 'Validation errors found', validationErrors: record.data.validation_errors };
				} else {
					return { error: false, message: 'All users added in your class successfully', data: record.data };
				}
			} else {
				throw { error: true, message: record.data.sqlMessage };
			}
		} else {
			throw { error: true, message: 'non-teacher user' };
		}
	}

	// release user from class using loginId of device/project
	async releaseUserFromClass(loginId, callback) {
		const isTeacher = await this.isTeacher();
		if (isTeacher) {
			this.sqldb.releaseUserFromClass(loginId, record => {
				if (record) {
					callback(null, { error: false, message: 'User released from class successfully.', data: record });
				} else {
					callback({ error: true, message: 'Something went wrong' }, null);
				}
			});
		} else {
			callback({ error: true, message: 'non-teacher user' }, null);
		}
	}

	// get project types
	listProjectTypes(callback) {
		this.sqldb.listProjectTypes(record => {
			if (record.length > 0) {
				callback(null, { error: false, message: 'Projects found successfully', data: record });
			} else {
				callback({ error: true, message: record }, null);
			}
		});
	}

	// get class list using classId
	getRoster(classId, callback) {
		this.sqldb.getRosterForClass(classId, records => {
			if(records) {
				return callback(records)
			} else {
				return callback(null);
			}
		});
	}

	// To check if current user can impersonate a student using its loginId
	canImpersonate(projectLoginId, response) {
		this.sqldb.canImpersonate(this.uidBinary(), uuidToBytes(projectLoginId), response);
	}

	getWorkspace() {
		return new Workspace(this.uidString());
	}
}


module.exports = User;
