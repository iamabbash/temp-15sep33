// sqldb.js

const { log } = require('../util/logger.js');
const mysql = require('mysql2');
const env = require('util/env.js');
const { logEnum } = require('../util/constants.js');
const uuidToBytes = require('../util/uuidToBytes.js');
const bytesToUuid = require('../util/bytesToUuid.js');

function configureDatabase() {
	const mysqlSettings = {
		'host': env.SQL_HOST,
		'user': env.SQL_USER,
		'database': env.SQL_DATABASE,
		'password': env.SQL_PASSWORD
	};

	class SQLDatabase {

		constructor(config) {
			this.pool = mysql.createPool(config);
		}

		uidBinary(uid) {
			return uuidToBytes(uid);
		}

		healthCheck(ret) {
			const database = env.SQL_DATABASE;
			const HEALTH_QUERY = `SHOW DATABASES LIKE "${database}";`;
			this.pool.query(HEALTH_QUERY, [], function (err, rows, fields) {
				if (err) {
					log(logEnum.error, "sqldb health query failed " + err);
					ret(false);
					return;
				} else {
					// database should exist
					let success = rows && rows.length === 1;
					ret(success);
					return;
				}
			});
		}

		// check admin privilege
		checkAdminPrivilege(userId, ret) {
			this.pool.query(
				'CALL check_admin_privilege(?)',
				[userId],
				function (err, rows, fields) {
					if (err) {
						log(logEnum.error, "call check_admin_privilege" + " MYSQL: " + err);
						return ret(false);
					}

					return ret(rows[0][0].isAllowed === 1)
				}
			);
		}

		checkTeacher(user_id, ret) {
			this.pool.query(
				'CALL check_teacher(?)',
				[user_id],
				function (err, rows, fields) {
					if (err) {
						log(logEnum.error, "call check_teacher" + "MYSQL: " + err);
						return ret(false);
					}
					return ret(rows[0].length === 1)
				}
			);
		}

		accountTypes(user_id, ret) {
			this.pool.query(
				'CALL account_types(?)',
				[user_id],
				function (err, rows, fields) {
					if (err) {
						log(logEnum.error, "call account_types " + "MYSQL: " + err);
						return ret(false);
					}
					if (rows.length > 0) {
						if (rows[0].length > 0) {
							ret(rows[0].map((row) => {
								return row['account_type'];
							}));
						} else {
							ret([]);
						}
					} else {
						ret(false);
					}
				}
			);
		}

		getClassesForTeacher(user_id, ret) {
			this.pool.query(
				'CALL classes_for_teacher(?)',
				[user_id],
				function (err, rows, fields) {
					if (err) {
						log(logEnum.error, "call classes_for_teacher(" + user_id + ")" + "MYSQL:" + err);
						return ret(false);
					}
					if (rows.length > 0) {
						ret(rows[0]);
					} else {
						ret(false);
					}
				}
			);
		}

		getClassForTeacher(userId, classId, ret) {
			this.pool.query(
				'call class_for_teacher(?, ?)',
				[userId, classId],
				function (err, rows, fields) {
					if (err) {
						log(logEnum.error, "call class_for_teacher(" + userId + ", " + classId + ") MYSQL:" + err);
						return ret(false);
					}
					if (rows.length > 0) {
						log(logEnum.info, "class_for_teacher: " + JSON.stringify(rows));
						ret(rows[0]);
					} else {
						ret(false);
					}
				}
			)
		}

		getRosterForClass(classId, ret) {
			this.pool.query(
				'call roster_for_class(?)',
				[classId],
				function (err, rows, fields) {
					if (err) {
						log(logEnum.error, "call roster_for_class(" + classId + ") MYSQL:" + err);
						return ret(false);
					}
					if (rows.length > 0) {
						log(logEnum.info, "roster_for_class: " + JSON.stringify(rows));
						ret(rows[0]);
					} else {
						ret(false);
					}
				}
			)
		}

		// find the user registration record
		findRegisterRecordByToken(token, ret) {
			this.exec("find_register_record_by_token", token)
				.then((rows) => {
					log(logEnum.info, "find_register_record_by_token: " + JSON.stringify(rows));
					if (rows && rows.length && rows[0].length) {
						return ret(rows[0][0]);
					} else {
						return ret(false);
					}
				})
				.catch((err) => {
					log(logEnum.error, "error getting class registration: " + err);
					return ret(false);
				});
		}

		classRegistration(userId, ret) {
			this.exec('find_register_record_by_token', userId)
				.then(rows => {
					if (rows && rows.length && rows[0].length) {
						log(logEnum.info, "find_register_record_by_token: " + JSON.stringify(rows));
						ret(rows[0][0]);
					} else {
						ret(false);
					}
				})
				.catch(err => {
					log(logEnum.error, "error getting class registration: " + err);
					return ret(false);
				});
		}

		studentRegistration(userId, ret) {
			this.exec('student_registration', userId)
				.then(rows => {
					if (rows && rows.length && rows[0].length) {
						log(logEnum.info, "student_registration: " + JSON.stringify(rows));
						ret(rows[0][0]);
					} else {
						ret(false);
					}
				})
				.catch(err => {
					log(logEnum.error, "error getting student registration: " + err);
					return ret(false);
				});
		}

		// create account
		createOrganizationAccount(username, passwordHashed, orgId, projectId, accountType, currentUserId, userEmail, firstName, lastName, phoneNumber, ret) {
			this.exec("create_organization_account_with_project_and_account_type",
				username, passwordHashed, orgId, projectId, accountType, currentUserId, userEmail, firstName, lastName, phoneNumber)
				.then((rows) => {
					if (rows && rows.length && rows[0].length) {
						log(logEnum.info, "create_organization_account_with_project_and_account_type: " + JSON.stringify(rows));
						return ret(rows[0][0]);
					} else {
						return ret(false);
					}
				})
				.catch((err) => {
					log(logEnum.error, "error create_organization_account_with_project_and_account_type: " + err);
					return ret(false);
				});
		}

		findOrganization(orgname, ret) {
			this.exec("find_organization", orgname)
				.then((rows) => {
					if (rows && rows.length && rows[0].length) {
						log(logEnum.info, "find_organization: " + JSON.stringify(rows));
						return ret(rows[0][0]);
					} else {
						return ret(false);
					}
				});
		}

		findLoginByAccountName(username, org_id, ret) {
			this.exec("find_login_by_account_name", username, org_id)
				.then((rows) => {
					if (rows && rows.length && rows[0].length) {
						log(logEnum.info, "find_login_by_account_name: " + JSON.stringify(rows));
						return ret(rows[0][0]);
					} else {
						return ret(false);
					}
				})
				.catch((err) => {
					log(logEnum.error, "error find_login_by_account_name: " + err);
					return ret(false);
				});
		}

		timestampLoginByUserId(userId, ret) {
			const id = this.uidBinary(userId);
			this.exec("timestamp_login_by_user_id", id)
				.then((rows) => {
					if (rows && rows.length && rows[0].length) {
						return ret(rows[0][0]);
					} else {
						return ret(false);
					}
				})
				.catch((err) => {
					return ret(false);
				});
		}

		findUserByDeviceCode(deviceCode, ret) {
			this.exec('user_by_device_code', deviceCode)
				.then(rows => {
					if (rows && rows.length && rows[0].length) {
						log(logEnum.info, "user_by_device_code: " + JSON.stringify(rows));
						return ret(rows[0][0]);
					} else {
						return ret(false);
					}
				})
				.catch(err => {
					log(logEnum.error, 'Error user_by_device_code(' + deviceCode + '): ' + JSON.stringify(err));
					ret(false);
				});
		}

		async findUserById(user_id, ret) {
			let value = null;
			this.exec("find_user_by_id", user_id)
				.then((rows) => {
					if (rows && rows.length && rows[0].length) {
						value = rows[0][0];
						log(logEnum.info, "find_user_by_id: " + JSON.stringify(value));
						return ret(rows[0][0]);
					} else {
						return ret(false);
					}
				})
				.catch(err => {
					log(logEnum.error, 'Error find_user_by_id(' + user_id + '): ' + JSON.stringify(err));
					if (!value) {
						return ret(false);
					} else {
						return ret(value);
					}
				});
		}

		// rename student
		setName(userId, currentUserId, name, projectCode, result) {
			this.exec('set_code_user_name', userId, uuidToBytes(currentUserId), name, projectCode)
				.then(noResult => {
					log(logEnum.info, "set_code_user_name: " + userId);
					result(true);
				})
				.catch(err => {
					log(logEnum.error, 'Failed to set name (' + name + ') for user ' + bytesToUuid(userId) + ': ' + JSON.stringify(err));
					result(false)
				});
		}

		// get project list
		async listProjectTypes(ret) {
			try {
				const [projects] = await this.exec("list_projects");
				return ret(projects);
			} catch (error) {
				return ret([]);
			}
		}

		newClassCode(ret) {
			this.exec('new_class_code')
				.then(rows => {
					if (rows && rows.length && rows[0].length) {
						log(logEnum.info, "new_class_code: " + JSON.stringify(rows));
						ret(rows[0][0]['new_code']);
					} else {
						return ret(false);
					}
				})
				.catch(err => {
					ret(false);
				});
		}

		// login students using projectCode & classCode
		userForShortCodes(deviceCode, classCode, ret) {
			this.exec("user_for_short_codes", deviceCode, classCode)
				.then((rows) => {
					if (rows && rows.length && rows[0].length) {
						log(logEnum.info, "user_for_short_code(" + JSON.stringify(rows[0][0]) + ")");
						const { user_id, login_timer } = rows[0][0];

						function wrapRetWithTime(ret) {
							return function (userResult) {
								userResult.login_timer = login_timer;
								return ret(userResult);
							};
						}

						// Wrap the ret callback to include the time value
						this.findUserById(user_id, wrapRetWithTime(ret));
					} else {
						return ret(false);
					}
				})
				.catch((err) => {
					log(logEnum.error, "mysql err in user_for_short_codes: " + err);
					return ret(false);
				});
		}

		// to check if current user can impersonate a student
		async canImpersonate(loggedInUserId, projectLoginId, ret) {
			// check if logged in user is site_admin
			this.checkAdminPrivilege(loggedInUserId, isSiteAdmin => {
				if (isSiteAdmin) {
					ret(true);
				} else {
					// check if logged in user(teacher) is authorized to access student
					this.exec('can_impersonate', loggedInUserId, projectLoginId)
						.then(rows => {
							ret(rows && rows.length && rows[0].length);
						})
						.catch(err => {
							ret(false);
						});
				}
			});
		}

		// add multiple users into a class with validation
		async addMultipleUsersInClass(userLoginId, classCode, usersArray) {
			try {
				const _result = await this.exec('add_multiple_users_in_class', userLoginId, classCode, JSON.stringify(usersArray));
				return { status: true, data: _result[0][0] };
			} catch (err) {
				log(logEnum.error, "mysql err in add_multiple_users_in_class: " + err);
				return { status: false, data: err };
			}
		}

		// Release user from class by sending its loginId in binary
		releaseUserFromClass(loginId, result) {
			this.exec('release_user_from_class', this.uidBinary(loginId)).then(() => {
				result(true);
			}).catch(err => {
				result(false)
			});
		}
		
		//Python editor routines
		async listPyToolboxColors(ret) {
			let value = null;
			this.exec("list_py_toolbox_colors")
				.then((rows) => {
					if (rows && rows.length) {
						let values = rows[0];
						let value = rows;
						let dataOut = [];
						for (let i=0; i<rows[0].length; i++){
							dataOut.push(rows[0][i].color_hex);
						}
						return ret(dataOut);
					} else {
						return ret(false);
					}
				})
				.catch(err => {
					log(err);
					log(logEnum.error, 'Error listPyToolboxColors (' + '' + '): ' + JSON.stringify(err));
					if (!value) {
						return ret(false);
					} else {
						return ret(value);
					}
				});
		}

		async listPyToolDrawers(ret) {
			let value = null;
			this.exec("list_py_tooldrawers", 15)
				.then((rows) => {
					if (rows && rows.length) {
						let values = rows[0];
						let value = rows;
						let dataOut = [];
						for (let i=0; i<rows[0].length; i++){
							let drawerObj = {
								toolboxId : 0,
								drawerId : 0,
								name : "",
								dispOrd: 0,
								icon : "",
								descShort : "",
								descLong : ""
							}; 
							drawerObj.drawerId = rows[0][i].drawer_id;
							drawerObj.toolboxId = rows[0][i].toolbox_id;
							drawerObj.name = rows[0][i].name;
							drawerObj.dispOrd = rows[0][i].disp_ord;
							drawerObj.icon = rows[0][i].icon;
							drawerObj.descShort = rows[0][i].desc_short;
							drawerObj.descLong = rows[0][i].desc_long;
							dataOut.push(drawerObj);
						}
						return ret(dataOut);
					} else {
						return ret(false);
					}
				})
				.catch(err => {
					log(err);
					log(logEnum.error, 'Error listPyToolDrawers (' + '' + '): ' + JSON.stringify(err));
					if (!value) {
						return ret(false);
					} else {
						return ret(value);
					}
				});
		}


		async listPyRefContents(ret) {
			let value = null;
			this.exec("list_py_ref_contents", 15)
				.then((rows) => {
					if (rows && rows.length) {
						let values = rows[0];
						let value = rows;
						let dataOut = [];
						for (let i=0; i<rows[0].length; i++){
							let contentObj = {
								contentId : 0,
								drawerId : 0,
								dispOrd : 0,
								refCode : 0,
								name : "",
								descShort : "",
								descLong : "",
								image : "",
								code : ""
							}; 
							contentObj.contentId = rows[0][i].content_id;
							contentObj.drawerId = rows[0][i].drawer_id;
							contentObj.dispOrd = rows[0][i].disp_ord;
							contentObj.refCode = rows[0][i].ref_code;
							contentObj.name = rows[0][i].name;
							contentObj.descShort = rows[0][i].desc_short;
							contentObj.descLong = rows[0][i].desc_long;
							contentObj.image = "";  //rows[0][i].image
							contentObj.code = rows[0][i].code;
							dataOut.push(contentObj);
						}
						return ret(dataOut);
					} else {
						return ret(false);
					}
				})
				.catch(err => {
					log(err);
					log(logEnum.error, 'Error listPyRefContents (' + '' + '): ' + JSON.stringify(err));
					if (!value) {
						return ret(false);
					} else {
						return ret(value);
					}
				});
		}

		// Execute whatever SQL you want (mainly for testing).
		rawSqlExec(sqlQuery) {
			return new Promise((resolve, reject) => {
				this.pool.query(sqlQuery, null, function (err, rows, fields) {
					if (err) {
						log(logEnum.error, "mysql err in call " + sqlQuery + " error: " + err);
						reject(err);
						return;
					} else {
						resolve(rows);
						return;
					}
				});
			});
		}

		// make general SQL queries with promise api
		exec() {
			try {
				let args = Array.from(arguments);
				return new Promise((resolve, reject) => {
					if (args.length < 1) {
						log(logEnum.warn, "no arguments in sql call");
						reject();
						return;
					}

					let proc = args[0];
					args = args.slice(1);
					let params = args.map(x => '?').join(', ');

					this.pool.query(`CALL ${proc}(${params})`, args, function (err, rows, fields) {
						if (err) {
							log(logEnum.error, "mysql err in call " + proc + " error: " + err);
							reject(err);
							return;
						} else {
							resolve(rows);
							return;
						}
					});
				});
			} catch (error) {
				return error;
			}
		}
	};

	return new SQLDatabase(mysqlSettings);
}

module.exports = configureDatabase;
