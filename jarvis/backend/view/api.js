// api.js
const { log, frontEndLog } = require('../util/logger.js');
const express = require('express');
const Analytics = require('model/analytics.js');
const validator = require('../util/validator.js');
const checkAccess = require('../util/checkAccess.js');
const bytesToUuid = require('util/bytesToUuid.js');
const uuidToBytes = require('../util/uuidToBytes.js');
const User = require('../model/user.js');
const PyToolbox = require('../model/pytoolbox');
const jwt = require('jsonwebtoken');
const { logEnum, functions } = require('../util/constants.js');
const { decodeToken, formatDate, formatDatetime } = require('../util/helperFuntion');
const getAccountPermissions = require('../util/getAccountPermissions.js');
const Box = require('../model/box.js');
const nodemailer = require('../util/nodemailer.js');
const ZohoDesk = require('../model/zoho.js')
const multer = require('multer');
const upload = multer();
const axios = require('axios');
const stream = require('stream');
const env = require('util/env.js');
const { GetS3Client, writeToTimestream } = require("../util/aws.js");



const logRequestDetails = (fileName, functionName, userId, sketchId, body) => {
	const truncatedBody = JSON.stringify(body).substring(0, 4096);
	log(logEnum.info, `File: ${fileName}, Function: ${functionName}, User ID: ${userId}, Sketch ID: ${sketchId || 'N/A'}, Body: ${truncatedBody}`);
};

// Helper function to validate required fields
const validateAndWriteRecord = (record, res, tableName = 'curriculum_journey') => {
	for (const dimension of record[0].Dimensions) {
		if (dimension.Value === undefined || dimension.Value === null) {
			log(logEnum.error, `Missing required value for dimension: ${dimension.Name}`);
			return res.status(400).send(`Missing required value for dimension: ${dimension.Name}`);
		}
	}
	writeToTimestream(tableName, record);
}

function configureApi(sqldb) {
	var router = express.Router();

	// runs as a middleware for all api's
	router.use(async (req, res, next) => {
		try {
			// check if org & user are active
			const isError = await checkAccess(sqldb, req.user.uid);
			if (isError) {
				return res.status(401).send(isError);
			}
			// get account permissions
			const accountPermissions = await getAccountPermissions(sqldb, req.user.uid);

			const reqToken = req.headers['authorization'];
			const sessionId = req.headers['session'];

			if (reqToken) {
				const { key, token } = decodeToken(reqToken);
				if (token == null) {
					return res.status(401).send("not signed in");
				} else {
					// verify jwt token
					jwt.verify(token, key, (err, user) => {
						if (err) {
							log(logEnum.error, "Not a valid token: " + JSON.stringify(err));
							return res.status(401).send("Not a valid token");
						}

						req.permissions = accountPermissions;

						req.user.orgId = user.orgId;
						req.user.isStudent = user.isStudent;
						req.user.sessionId = sessionId;

						if (user.isStudent) {
							req.user.studentCode = user.studentCode;
							req.user.classCode = user.classCode;
						}
						return next();
					});
				}
			} else if (req.isAuthenticated()) {
				return res.status(401).send("not signed in");
			}
		} catch (error) {
			log(logEnum.error, "/api verification error " + error);
			return res.status(401).send(error);
		}
	});

	// check if permission exists
	checkPermissionsExist = (req, func) => {
		return req.permissions.includes(func);
	}

	// send permission error message with status code 412
	sendPermissionErrorResponse = (res) => {
		return res.status(412).send("PERMISSION_DENIED");
	}

	// retrieve the user's UUID
	router.get('/user/uid', function (req, res) {
		let user = req.user;
		return res.status(200).send({
			data: user.uidString(),
			msg: "user's UUID retrieve successfully"
		});
	});



	// return classes of the user being impersonated by using projectLoginId
	router.get('/user/classes/code/:projectLoginId', (req, res) => {
		let user = req.user;
		let projectLoginId = req.params.projectLoginId;

		// To check if current user can impersonate a student using its loginId
		user.canImpersonate(projectLoginId, result => {
			if (result) {
				let user = new User(sqldb, projectLoginId);

				// return classes against loginId
				user.getClassesForTeacher((err, record) => {
					if (err) {
						log(logEnum.error, "Error in finding classes: " + JSON.stringify(err));
						return res.status(403).send({
							data: [],
							msg: err
						});
					} else {
						results = record.map(object => {
							return {
								projectId: object.project_id,
								project_name: object.project_name,
								project_toolbox: object.project_toolbox,
								teacher_class_id: object.teacher_class_id,
								teacher_id: bytesToUuid(object.teacher_id),
								class_code: object.class_code,
								name: object.name,
								archived: Boolean(object.archived),
								expired: Boolean(object.expired)
							}
						});
						return res.status(200).send({
							data: results,
							msg: "User impersonated successfully"
						});
					}
				});
			} else {
				return res.status(401).send({
					data: [],
					msg: "unauthorized"
				});
			}
		});
	});

	// retrieve the teachers class list
	router.get('/user/classes', (req, res) => {
		let user = req.user;

		if (!checkPermissionsExist(req, functions.view_manage_classes)) {
			return sendPermissionErrorResponse(res);
		}

		user.getClassesForTeacher((err, record) => {
			if (err) {
				log(logEnum.error, "Error getting teacher class list: " + JSON.stringify(err));
				return res.status(403).send({
					data: [],
					msg: err
				});
			} else {
				results = record.map(object => {
					return {
						projectId: object.project_id,
						project_name: object.project_name,
						project_toolbox: object.project_toolbox,
						teacher_class_id: object.teacher_class_id,
						teacher_id: bytesToUuid(object.teacher_id),
						class_code: object.class_code,
						name: object.name,
						archived: Boolean(object.archived),
						expired: Boolean(object.expired),
						startDate: object.start_date,
						endDate: object.end_date,
						isConsumable: Boolean(object.is_consumable),
						projectIconName: object.project_icon_name
					}
				});
				return res.status(200).send({
					data: results,
					msg: "Teacher class list retrived successfully"
				});
			}
		});
	});

	router.get('/user/class/:classId/roster', (req, res) => {
		let user = req.user;
		let classId = req.params.classId;

		if (!checkPermissionsExist(req, functions.view_manage_classes)) {
			return sendPermissionErrorResponse(res);
		}

		user.getRoster(classId, result => {
			if (result == null) {
				log(logEnum.info, "user found by classId: " + classId);
				return res.status(403).send({
					data: [],
					msg: "class not found"
				});
			}

			results = result.map(obj => {
				return {
					login_id: obj.login_id,
					login_username: obj.name,
					project_code: obj.login_username
				}
			});

			return res.status(200).send({
				data: results,
				msg: "User found successfully"
			});
		});
	});

	// get a new unique class code
	router.get('/user/class/code/new', (req, res) => {
		let user = req.user;

		if (!checkPermissionsExist(req, functions.view_manage_classes)) {
			return sendPermissionErrorResponse(res);
		}

		sqldb.newClassCode(results => {
			if (results) {
				log(logEnum.info, "New class code: " + JSON.stringify(results));
				return res.status(200).send(JSON.stringify(results));
			} else {
				return res.status(403).end();
			}
		});
	});

	router.get('/user/class/:classId', (req, res) => {
		let user = req.user;
		let classId = req.params.classId;

		if (!checkPermissionsExist(req, functions.view_manage_classes)) {
			return sendPermissionErrorResponse(res);
		}

		user.getClass(classId, result => {
			if (result == null) {
				log(logEnum.info, "class not found: " + classId);
				return res.status(403).send({
					data: [],
					msg: '{"message": "class ' + classId + ' not found"}'
				});
			}
			let classObject = {
				project_name: result.project_name,
				project_toolbox: result.project_toolbox,
				teacher_class_id: result.teacher_class_id,
				teacher_id: result.teacher_id,
				class_code: result.class_code,
				name: result.name,
				archived: Boolean(result.archived)
			};
			return res.status(200).send({
				data: classObject,
				msg: "Class Id found successfully"
			});
		});
	});

	// return info of the user being impersonated by using projectLoginId
	router.get('/user/info/code/:projectLoginId', (req, res) => {
		let user = req.user;
		let projectLoginId = req.params.projectLoginId;

		// To check if current user can impersonate a student using its loginId
		user.canImpersonate(projectLoginId, result => {
			if (result) {
				let user = new User(sqldb, projectLoginId);

				// return impersonating user's info
				user.getUserRecord((err, record) => {
					if (err) {
						log(logEnum.error, "user not found by code: " + JSON.stringify(err));
						return res.status(403).send({
							data: [],
							msg: err
						});
					} else {
						return res.status(200).send({
							data: record,
							msg: "impersonated user info found successfully"
						});
					}
				});
			} else {
				return res.status(401).send({
					data: [],
					msg: "unauthorized"
				});
			}
		});
	});

	// retrieve the user's login info
	router.get('/user/info', function (req, res) {
		let user = req.user;
		user.getUserRecord((err, record) => {
			if (err) {
				log(logEnum.error, "user not found: " + JSON.stringify(err));
				return res.status(403).send({
					data: {},
					msg: err
				});
			} else {
				if (!record.classCode && req.permissions.length == 0) {
					sendPermissionErrorResponse(res);
				}
				return res.status(200).send({
					data: record,
					msg: "User's login info retrived successfully"
				});
			}
		});
	});

	// retrieve the user's tinkrcode urls
	router.get('/get-tinkrcode-urls', async (req, res) => {
		const currentUserOrgId = req.user.orgId;

		try {
			if (!checkPermissionsExist(req, functions.view_manage_classes)) {
				return sendPermissionErrorResponse(res);
			}
			const [result] = await sqldb.exec("get_tinkrcode_url", uuidToBytes(currentUserOrgId));

			return res.status(200).send({
				data: result,
				msg: "Tinkrcode urls found successfully",
				error: false
			});
		} catch (error) {
			log(logEnum.error, `Error fetching tinkrcode urls for organization ID ${currentUserOrgId}: ${error}`);
			return res.status(403).send({
				data: [],
				msg: `Error fetching data!`,
				error: true
			});
		}
	});

	//python toolboxes
	router.get('/editor-py/toolboxcolors', (req, res) => {
		let user = req.user;
		let classId = req.params.classId;

		//  no permissions check at the moment
		// RPB-to add
		/* 
		if (!checkPermissionsExist(req, functions.view_manage_classes)) {
			return sendPermissionErrorResponse(res);
		}
		*/

		let pytoolbox = new PyToolbox(sqldb);

		pytoolbox.listPythonToolboxColors((err, record) => {
			if (err) {
				log(logEnum.error, "Error in getting Python Toolbox Colors: " + JSON.stringify(err));
				return res.status(403).send({
					data: [],
					msg: err
				});
			} else {
				let _response = { error: record.error, message: record.message, data: [] };
				_response.data = record.data;

				return res.status(200).send({
					data: _response,
					msg: "Python color blocks"
				});
			}
		});
	});

	router.get('/editor-py/drawers', (req, res) => {
		// makes multiple calls to get everything in one shot
		let user = req.user;
		let classId = req.params.classId;
		let projectType = 15;   //should come from the parameters !!!  RBP-todo

		//  no permissions check at the moment
		// RPB-to add
		/* 
		if (!checkPermissionsExist(req, functions.view_manage_classes)) {
			return sendPermissionErrorResponse(res);
		}
		*/

		let pytoolbox = new PyToolbox(sqldb);

		pytoolbox.listPythonToolDrawers((err, record) => {
			if (err) {
				log(logEnum.error, "Error in getting Python Tool Drawers: " + JSON.stringify(err));
				return res.status(403).send({
					data: [],
					msg: err
				});
			} else {
				let _response = { error: record.error, message: record.message, data: [] };
				_response.data = record.data;
				return res.status(200).send({
					data: _response,
					msg: "Python Tool Drawerss"
				});
			}
		});
	});


	router.get('/editor-py/contents', (req, res) => {
		// makes multiple calls to get everything in one shot
		let user = req.user;
		let classId = req.params.classId;
		let projectType = 15;   //should come from the parameters !!!  RBP-todo

		//  no permissions check at the moment
		// RPB-to add
		/* 
		if (!checkPermissionsExist(req, functions.view_manage_classes)) {
			return sendPermissionErrorResponse(res);
		}
		*/

		let pytoolbox = new PyToolbox(sqldb);

		pytoolbox.listPythonRefContents((err, record) => {
			if (err) {
				log(logEnum.error, "Error in getting Python Reference Contents: " + JSON.stringify(err));
				return res.status(403).send({
					data: [],
					msg: err
				});
			} else {
				let _response = { error: record.error, message: record.message, data: [] };
				_response.data = record.data;

				return res.status(200).send({
					data: _response,
					msg: "Python Reference Content"
				});
			}
		});
	});

	// get tool list by project id
	router.get('/get-tools-by-project/:projectId', async (req, res) => {
		const { projectId } = req.params;

		try {
			// check if project id exists
			if (!projectId) {
				return res.status(400).send({
					data: [],
					msg: "Project ID is required"
				});
			}

			const [rows] = await sqldb.exec("list_tools_by_project", projectId);
			if (rows.length) {
				return res.status(200).send({
					data: rows,
					message: "Tools found successfully"
				});
			} else {
				return res.status(200).send({
					data: [],
					message: "No tools found"
				});
			}
		} catch (error) {
			log(logEnum.error, `Error getting tools list: ${error}`);
			return res.status(403).send({
				data: [],
				msg: `Error getting tools list`
			});
		}
	});

	// update account profile
	router.put('/edit-profile', async (req, res) => {
		const { userEmail, firstName, lastName, phoneNumber } = req.body;
		const currentUserId = req.user.uid;

		// Log userId and first 500 characters of the body
		logRequestDetails('api.js', 'router.put(/edit-profile)', currentUserId, null, req.body);

		const sendErrorResponse = (errorCode) => {
			return res.status(403).send({
				code: errorCode.toString(),
				status: 0
			});
		};

		try {
			if (!validator.email(userEmail)) {
				return sendErrorResponse("INVALID_EMAIL");
			}

			if (!firstName || !lastName) {
				return sendErrorResponse("FIRST_LAST_NAME_MISSING");
			}

			const [result] = await sqldb.exec("update_user_profile", uuidToBytes(currentUserId), userEmail, firstName, lastName, phoneNumber);

			if (result[0].status == 0) {
				return res.status(422).send(result[0]);
			} else {
				return res.status(200).send(result[0]);
			}
		} catch (error) {
			log(logEnum.error, `Error updating user with ID ${currentUserId}: ${error}`);
			return sendErrorResponse("UPDATE_ACCOUNT_ERROR");
		}
	});

	// send otp for email verification
	router.put('/send-otp', async (req, res) => {
		const currentUserId = req.user.uid;

		try {
			const [user] = await sqldb.exec('update_otp_for_user', uuidToBytes(currentUserId));
			if (!user[0].user_email) {
				return res.status(400).send("No Email Found");
			}
			nodemailer.sendVerificationEmail(user[0]);

			return res.status(200).send("Otp send successfully");
		} catch (error) {
			log(logEnum.error, `Error sending otp for user ID ${currentUserId}: ${error}`);
			return res.status(403).send(`Error sending otp for user ID ${currentUserId}: ${error}`);
		}
	});

	// verify otp
	router.put('/verify-otp', async (req, res) => {
		const currentUserId = req.user.uid;
		const { otp } = req.body;

		try {
			// check if otp is provided
			if (isNaN(otp)) {
				return res.status(400).send("INVALID_OTP");
			}

			const [result] = await sqldb.exec("verify_otp", uuidToBytes(currentUserId), otp);
			if (result[0].status == 0) {
				return res.status(422).send(result[0]);
			} else {
				return res.status(200).send(result[0]);
			}
		} catch (error) {
			log(logEnum.error, `Error validating otp (${otp}): ${error}`);
			return res.status(403).send("ERROR_VALIDATING_OTP");
		}
	});

	// retrieve the user's workspace info
	router.get('/user/workspace', function (req, res) {
		let user = req.user;
		let workspace = user.getWorkspace();

		workspace.getWorkspace((err, workspaceData) => {
			if (err) {
				log(logEnum.error, "Error in user workspace: " + JSON.stringify(err));
				return res.status(403).send({
					data: {},
					msg: err
				});
			} else {
				return res.status(200).send({
					data: workspaceData,
					msg: "Workspace info retrived successfully"
				});
			}
		});
	});

	function filterOutProgramXML(key, value) {
		if (key === "program") return undefined;
		return value;
	}

	// return sketches of the user being impersonated by using projectLoginId
	router.get('/user/sketches/code/:projectLoginId', (req, res) => {
		let user = req.user;
		let projectLoginId = req.params.projectLoginId;

		// To check if current user can impersonate a student using its loginId
		user.canImpersonate(projectLoginId, result => {
			if (result) {
				let user = new User(sqldb, projectLoginId);
				let workspace = user.getWorkspace();

				// return sketches of the impersonating user
				workspace.getSketchListing((err, details) => {
					if (err) {
						log(logEnum.error, "Error in finding sketches: " + JSON.stringify(err));
						return res.status(403).send({
							data: [],
							msg: err
						});
					} else {
						return res.status(200).send({
							data: details, filterOutProgramXML,
							msg: "Sketches of impersonating users"
						});
					}
				});
			} else {
				return res.status(401).send({
					data: [],
					msg: err
				});
			}
		});
	});

	// retrieve the user's sketch listing info
	router.get('/user/sketches', function (req, res) {
		let user = req.user;
		let workspace = user.getWorkspace();

		workspace.getSketchListing((err, details) => {
			if (err) {
				log(logEnum.error, "Error in listing info: " + JSON.stringify(err));
				return res.status(403).send({
					data: [],
					msg: err
				});
			} else {
				return res.status(200).send({
					data: details, filterOutProgramXML,
					msg: "Sketch list info retrived successfully"
				});
			}
		});
	});

	// return trashcan sketches of the user being impersonated by using projectLoginId
	router.get('/user/trashcan/code/:projectLoginId', (req, res) => {
		let user = req.user;
		let projectLoginId = req.params.projectLoginId;

		// To check if current user can impersonate a student using its loginId
		user.canImpersonate(projectLoginId, result => {
			if (result) {
				let user = new User(sqldb, projectLoginId);
				let workspace = user.getWorkspace();

				// return trashcan sketches of the impersonating user
				workspace.getTrashcanListing((err, details) => {
					log(logEnum.error, "Error in finding trashcan sketches: " + JSON.stringify(err));
					if (err) {
						return res.status(403).send({
							data: [],
							msg: err
						});
					} else {
						return res.status(200).send({
							data: details, filterOutProgramXML,
							msg: "trashcan sketches of the impersonating user"
						});
					}
				});
			} else {
				return res.status(401).send({
					data: [],
					msg: err
				});
			}
		});
	});

	// retrieve the user's trashcan listing
	router.get('/user/trashcan', function (req, res) {
		let user = req.user;
		let workspace = user.getWorkspace();
		workspace.getTrashcanListing((err, details) => {
			if (err) {
				log(logEnum.error, "Error in trashcan listing: " + JSON.stringify(err));
				return res.status(403).send({
					data: [],
					msg: err
				});
			} else {
				return res.status(200).send({
					data: details, filterOutProgramXML,
					msg: "retrieved user's trashcan listing"
				});
			}
		});
	});

	// archive all download
	router.get('/download/archive/workspace/:downloadName?', function (req, res) {
		let user = req.user;
		let workspace = user.getWorkspace();

		let downloadName = req.params.downloadName || "archive.zip";

		workspace.getArchiveBuffer((buffer) => {
			if (!buffer) {
				return res.status(403).send("unable to download archive file.");
			}

			res.set({
				'Content-Disposition': `attachment; filename=${downloadName}`,
				'Content-Type': "application/zip"
			});
			return res.status(200).send(buffer);
		})
	});

	// archive all download for impersonating user
	router.get('/:projectLoginId/download/archive/workspace/:downloadName?', function (req, res) {

		let user = req.user;
		let projectLoginId = req.params.projectLoginId;
		let downloadName = req.params.downloadName || "archive.zip";

		// To check if current user can impersonate a student using its loginId
		user.canImpersonate(projectLoginId, result => {
			if (!result) {
				return res.sendStatus(401).end();
			}
			let impersonateUser = new User(sqldb, projectLoginId);
			let workspace = impersonateUser.getWorkspace();

			// get all sketches and archive them
			workspace.getArchiveBuffer((buffer) => {
				if (!buffer) {
					return res.status(403).send("unable to download archive file.");
				}

				res.set({
					'Content-Disposition': `attachment; filename=${downloadName}`,
					'Content-Type': "application/zip"
				});

				return res.status(200).send(buffer);
			});
		});
	});

	// retrieve a user's sketch
	router.get('/sketch/:sketchId', function (req, res) {
		let user = req.user;
		let workspace = user.getWorkspace();
		let sketchId = req.params.sketchId;

		workspace.getSketch(sketchId, (err, sketch) => {
			if (err) {
				log(logEnum.error, "Error in getting user sketch: " + JSON.stringify(err));
				return res.status(403).send({
					data: [],
					msg: "unable to download archive file. "
				});
			} else {
				return res.status(200).send({
					data: sketch,
					msg: "User sketch retrived successfully"
				});
			}
		});
	});

	function containsBadWords(name, res) {
		if (validator.isProfane(name)) {
			return res.status(403).send("BAD WORDS");
		}
		return false;
	}

	// commit changes to a sketch
	router.put('/sketch/:sketchId', function (req, res) {
		let user = req.user;
		let workspace = user.getWorkspace();
		const sketchId = req.params.sketchId;
		const currentUserId = req.user.uid;
		const { orgId, sessionId } = req.user;
		const projectName = req.body['name'];

		if (containsBadWords(projectName, res)) {
			return;
		}

		// Log userId, sketchId, and first 500 characters of the body
		logRequestDetails('api.js', 'router.put(/sketch/:sketchId)', currentUserId, sketchId, req.body);

		let updateData = { ...req.body, "modified_date": Date.now() };
		workspace.updateSketch(sketchId, updateData, async (err, sketch) => {
			if (err) {
				log(logEnum.error, "Error in changes to sketch: " + JSON.stringify(err));
				return res.status(403).send(err);

			} else {
				const sketchInString = JSON.stringify(req.body.program);
				const sketchSize = new TextEncoder().encode(sketchInString).length;

				const record = [{
					"Dimensions": [
						{ "Name": "org_id", "Value": orgId },
						{ "Name": "user_id", "Value": currentUserId },
						{ "Name": "project_type", "Value": req.body.projectType },
						{ "Name": "sketch_name", "Value": projectName },
						{ "Name": "sketch_id", "Value": sketchId },
						{ "Name": "is_student", "Value": user.isStudent ? "true" : "false" },
						{ "Name": "session_id", "Value": sessionId },
						...(user.isStudent ? [
							{ "Name": "student_code", "Value": user.studentCode },
							{ "Name": "class_code", "Value": user.classCode }
						] : [])
					],
					"MeasureName": 'sketch_size',
					"MeasureValue": String(sketchSize),
					"MeasureValueType": "DOUBLE",
					"Time": String(Date.now()),
					"TimeUnit": "MILLISECONDS"
				}];

				writeToTimestream('sketch_journey', record);
				return res.status(200).send("success");
			}
		});
	});

	// to rename the student using projectLoginId
	router.put('/:projectLoginId/name', (req, res) => {
		const user = req.user;
		const { name, projectCode } = req.body;
		const projectLoginId = req.params.projectLoginId;

		if (!name || !projectCode) {
			return res.status(404).send({ error: true, message: 'ID_PROJECT_MISSING' });
		} else if (isNaN(projectCode.trim()) || projectCode.trim().length != 5) {
			return res.status(404).send({ error: true, message: 'PROJECT_CODE_5_DIGIT_INTEGER_ERROR' });
		}

		// To check if current user can impersonate a student using its loginId
		user.canImpersonate(projectLoginId, async result => {
			if (!result) {
				return res.status(401).end();
			}
			const student = new User(sqldb, projectLoginId);

			// calling rename function
			student.setCodeUsersName(name, projectCode, user.uid, result => {
				if (result) {
					return res.status(200).send({ error: false, message: 'STUDENT_UPDATE_SUCCESS' });
				} else {
					return res.status(403).send({ error: true, message: 'STUDENT_UPDATE_FAILURE' });
				}
			});
		});
	});

	// to create a new program for the user being impersonated using projectLoginId
	router.post('/:projectLoginId/workspace/create', function (req, res) {
		let user = req.user;
		let projectName = req.body['name'];
		let projectType = 'None';
		if ('project_type' in req.body) {
			projectType = req.body['project_type'];
		}
		let projectLoginId = req.params.projectLoginId;

		// To check if projectName contains invalid words
		if (containsBadWords(projectName, res)) {
			return res.status(403).end();
		}

		// To check if current user can impersonate a student using its loginId
		user.canImpersonate(projectLoginId, result => {
			if (result) {
				let user = new User(sqldb, projectLoginId);
				let workspace = user.getWorkspace();
				log(logEnum.info, "new sketch body:" + JSON.stringify(req.body));

				// calling create sketch function
				sqldb.exec('prog_lang', projectType)
					.then((rows) => {
						let language = rows[0][0].prog_lang_code;
						workspace.createSketch(projectName, null, projectType, language, (err, sketch) => {
							if (err) {
								log(logEnum.error, "Error in creating sketches: " + JSON.stringify(err));
								return res.status(403).send(err);
							} else {
								return res.status(200).send(JSON.stringify(sketch));
							}
						})
					})
					.catch((error) => {
						return res.status(500).send(error)
					});
			} else {
				return res.status(401).end()
			}
		});
	});

	// create a new project
	router.post('/workspace/create', function (req, res) {
		let user = req.user;
		let workspace = user.getWorkspace();
		let projectName = req.body['name'];
		let projectType = 'None';
		if ('project_type' in req.body) {
			projectType = req.body['project_type'];
		}

		if (containsBadWords(projectName, res)) {
			return;
		}

		log(logEnum.info, "new sketch body:" + JSON.stringify(req.body));
		sqldb.exec('prog_lang', projectType)
			.then((rows) => {
				let language = rows[0][0].prog_lang_code;
				workspace.createSketch(projectName, null, projectType, language, (err, sketch) => {
					if (err) {
						log(logEnum.error, "Error in new sketch body: " + JSON.stringify(err));
						return res.status(403).send(err);
					} else {
						return res.status(200).send(JSON.stringify(sketch));
					}
				});
			})
			.catch((error) => {
				return res.status(500).send(error)
			});
	});

	// share sketch across multiple accounts
	router.post('/workspace/share-sketch', async (req, res) => {
		const { userIds, projectName, projectType, program } = req.body;

		// check for teacher access
		if (!checkPermissionsExist(req, functions.view_manage_classes)) {
			return sendPermissionErrorResponse(res);
		}

		if (containsBadWords(projectName, res)) {
			return;
		}

		if (userIds.length === 0) {
			return res.status(422).send({
				msg: "NO_USER_SELECTED"
			});
		}

		await userIds.forEach(async (id, index) => {
			const user = new User(sqldb, id);
			const workspace = user.getWorkspace();
			try {
				const result = await sqldb.exec('prog_lang', projectType);
				const language = result[0][0].prog_lang_code;
				await workspace.createSketch(projectName, program, projectType, language, (err, sketch) => {
					try {
						if (userIds.length - 1 === index) {
							return res.status(200).send({
								msg: "SKETCHES_SHARED_SUCCESSFULLY"
							});
						}
					} catch (error) {
						log(logEnum.error, "Error sharing sketches" + JSON.stringify(error));
						return res.status(403).send({
							msg: "ERROR_SHARING_SKETCHES"
						});
					}
				});

			} catch (error) {
				return res.status(500).send(error);
			}

		});
	});

	// lock/unlock a projectType
	router.post('/workspace/lock/:sketchId', function (req, res) {
		let user = req.user;
		let workspace = user.getWorkspace();
		let sketchId = req.params.sketchId;
		let readOnly = req.body['readOnly'];
		workspace.setAttributes(sketchId, readOnly, (err, sketch) => {
			if (err) {
				log(logEnum.error, "Error in unlocking a project type: " + JSON.stringify(err));
				return res.status(403).send(err);
			} else {
				return res.status(200).send("success");
			}
		});
	});

	// duplicate a project
	router.post('/workspace/duplicate/:sketchId', function (req, res) {
		let user = req.user;
		let workspace = user.getWorkspace();
		let sketchId = req.params.sketchId;
		let newName = req.body['name'];

		if (containsBadWords(newName, res)) {
			return;
		}

		workspace.duplicateSketch(sketchId, newName, (err, sketch) => {
			if (err) {
				log(logEnum.error, "Error in duplicate a project: " + JSON.stringify(err));
				return res.status(403).send(err);
			} else {
				return res.status(200).send(JSON.stringify(sketch));
			}
		});

	});

	router.post('/workspace/rename/:sketchId', function (req, res) {
		let user = req.user;
		let workspace = user.getWorkspace();
		let sketchId = req.params.sketchId;

		let projectName = req.body['name'];

		if (containsBadWords(projectName, res)) {
			return;
		}

		workspace.renameSketch(sketchId, projectName, (err, result) => {
			if (err) {
				log(logEnum.error, "Error in rename of sketch: " + JSON.stringify(err));
				return res.status(403).send(err);
			} else {
				return res.status(200).send("success");
			}
		});
	});

	// move project to trashcan for the selected user using userId; Supports impersonation
	router.post('/workspace/trash/:userId/:sketchId', function (req, res) {
		let user = req.user;
		let workspace = user.getWorkspace();
		let sketchId = req.params.sketchId;
		let userId = req.params.userId;

		workspace.trashSketch(userId, sketchId, (err, result) => {
			if (err) {
				log(logEnum.error, "Error in removing project to trashcan: " + JSON.stringify(err));
				return res.status(403).send(err);
			} else {
				return res.status(200).send("success");
			}
		});

	});

	// restore project from trashcan for the selected user using userId; Supports impersonation
	router.post('/workspace/restore/:userId/:sketchId', function (req, res) {
		let user = req.user;
		let workspace = user.getWorkspace();
		let sketchId = req.params.sketchId;
		let userId = req.params.userId;

		workspace.restoreSketch(userId, sketchId, (err, result) => {
			if (err) {
				log(logEnum.error, "Error in restore workspace: " + JSON.stringify(err));
				return res.status(403).send(err);
			} else {
				return res.status(200).send("success");
			}
		});
	});

	// Add multiple students in a class with validation
	router.post('/add_multiple_users_in_class', async function (req, res) {
		try {
			let user = req.user;
			let { classCode, users } = req.body;

			if (!checkPermissionsExist(req, functions.view_manage_classes)) {
				return sendPermissionErrorResponse(res);
			}

			// Validate class code
			const classCodeValidation = validator.validateClassCode(classCode);
			if (!classCodeValidation.isValid) {
				return res.status(422).send({
					error: true,
					message: "Validation errors found",
					validationErrors: {
						class_code_error: classCodeValidation.error
					}
				});
			}

			// Validate users array with comprehensive validation
			const usersValidation = validator.validateUsersArray(users);
			if (!usersValidation.isValid) {
				return res.status(422).send({
					error: true,
					message: "Validation errors found",
					validationErrors: usersValidation.validationErrors
				});
			}

			// Use validated and sanitized values
			const result = await user.addMultipleUsersInClass(classCodeValidation.value, usersValidation.value);
			return res.status(200).send(result);
		} catch (err) {
			log(logEnum.error, "Error in adding multiple students: " + JSON.stringify(err));
			
			// Handle different types of errors appropriately
			if (err.error && err.validationErrors) {
				// This is a validation error from the database procedure
				return res.status(422).send(err);
			} else if (err.error && err.message === 'non-teacher user') {
				// Permission error
				return res.status(422).send(err);
			} else if (err.error && err.message && err.message.includes('Incorrect class code')) {
				// Class access error
				return res.status(422).send(err);
			} else {
				// Unexpected error
				return res.status(500).send({
					error: true,
					message: 'Internal server error occurred while processing the request'
				});
			}
		}
	});

	// Release student from class using device loginId
	router.post('/release_user_from_class', function (req, res) {
		let user = req.user;
		let loginId = req.body['loginId'];

		if (!checkPermissionsExist(req, functions.view_manage_classes)) {
			return sendPermissionErrorResponse(res);
		}

		user.releaseUserFromClass(loginId, async (err, result) => {
			if (err) {
				log(logEnum.error, "Error in releasing user " + JSON.stringify(err));
				return res.status(403).send({
					data: {},
					msg: err
				});
			} else {
				const workspace = user.getWorkspace();

				// delete from MongoDB
				await workspace.deleteDataByUserIds([loginId]);

				return res.status(200).send({
					data: result,
					msg: "Student removed from class successfully"
				});
			}
		});
	});

	router.get('/getProjects', function (req, res, next) {
		let user = req.user;
		user.listProjectTypes((err, result) => {
			if (err || result.error) {
				return res.status(403).send(err);
			} else {
				return res.status(200).send(JSON.stringify(result));
			}
		});
	});

	router.get('/get-licensed-project-types', async function (req, res) {
		const currentUserOrgId = req.user.orgId;
		const filterNoTinkrCode = req.query.filterNoTinkrCode === 'true';

		try {
			const [projects] = await sqldb.exec(
				'get_project_types_with_license_status',
				[uuidToBytes(currentUserOrgId), filterNoTinkrCode]
			);

			return res.status(200).send({
				data: projects || [],
				msg: "Projects found successfully"
			});
		} catch (error) {
			log(logEnum.error, `Error fetching licensed projects for organization ID ${currentUserOrgId}: ${error}`);
			return res.status(403).send({
				data: [],
				msg: `Error fetching licensed projects for organization ID ${currentUserOrgId}`
			});
		}
	});

	/*
	 * Fetch getting started folder ID
	 */
	router.get('/getting-started', async (req, res) => {
		const currentUserOrgId = req.user.orgId;
		try {
			console.log(logEnum.info, `Looking for ${currentUserOrgId}`)
			const [rows] = await sqldb.exec("getting_started_folder", uuidToBytes(currentUserOrgId));
			if (rows.length) {
				return res.status(200).send({
					data: { folder_id: rows[0].folder_id },
					msg: "Getting started folder found successfully"
				});
			} else {
				return res.status(200).send({
					data: {},
					msg: "No getting started folder found"
				});
			}
		} catch (error) {
			log(logEnum.error, `Error getting started folder: ${error}`);
			return res.status(403).send({
				data: [],
				msg: `Error getting started folder`
			});
		}
	})

	/*
	 * Fetch curriculum details (desc.json file) from all licensed projects.
	 */
	router.get('/get-curriculum-details', async (req, res) => {
		const { classId } = req.params;
		const user = req.user;
		const currentUserOrgId = req.user.orgId;

		try {
			const [rawFolders] = await sqldb.exec("get_curriculum_for_licensed_project", uuidToBytes(currentUserOrgId));

			const curriculumFolders = rawFolders.map(folder => {
				return {
					license_id: folder.license_id,
					project_id: folder.project_id,
					project_name: folder.project_name,
					folder_path: folder.folder_path,
					curriculum_details: null
				}
			});

			for (folder of curriculumFolders) {
				let contents = await Box.getFile(folder.folder_path, "desc.json");
				if (!contents) {
					contents = "{}";
				}
				folder.curriculum_details = JSON.parse(contents);
			}

			if (curriculumFolders.length) {
				return res.status(200).send({
					data: curriculumFolders,
					msg: "Curriculum details found successfully"
				});
			} else {
				return res.status(200).send({
					data: [],
					msg: "No details not found"
				});
			}
		} catch (error) {
			log(logEnum.error, `Error getting curriculum details: ${error}`);
			return res.status(403).send({
				data: [],
				msg: `Error getting curriculum details`
			});
		}
	});

	/*
	 * Fetch curriculum details (desc.json) for the specified class ID.
	 */
	router.get('/get-curriculum-details/:classId', async (req, res) => {
		const { classId } = req.params;
		try {
			log(logEnum.info, `Looking for ${classId}`);
	
			const [rows] = await sqldb.exec("get_folder_id_for_curriculum", classId);
			if (rows.length) {
				let contents = await Box.getFile(rows[0].folder_path, "desc.json");
				let dataOut = {};
	
				if (!contents) {
					contents = "{}";
				}
				dataOut = JSON.parse(contents);
	
				let urlAWS = env.S3_CURRICULUM_URL;
				dataOut['urlAWS'] = `${urlAWS}\\${dataOut.name}\\${dataOut.grades}\\${dataOut.version}`;
	
				return res.status(200).send({
					data: dataOut,
					msg: "Curriculum details found successfully",
				});
			} else {
				return res.status(200).send({
					data: {},
					msg: "No details found",
				});
			}
		} catch (error) {
			log(logEnum.error, `Error getting curriculum details: ${error}`);
			return res.status(403).send({
				data: [],
				msg: "Error getting curriculum details",
			});
		}
	});

	/*
	 * Fetch curriculum details (desc.json) for the specified folder ID.
	 */
	router.get('/get-curriculum-details-by-folder/:folderId', async (req, res) => {
		const { folderId } = req.params;
		try {
			log(logEnum.info, `Looking for ${folderId}`)

			const contents = await Box.getFile(folderId, "desc.json");
			let dataOut
			if (!contents) {
				contents = "{}";
				dataOut = JSON.parse(contents)
			} else {
				dataOut = JSON.parse(contents)
				let urlAWS = env.S3_CURRICULUM_URL
				dataOut['urlAWS'] = urlAWS + "\\" + dataOut.name + "\\" + dataOut.grades + "\\" + dataOut.version;
			}
			return res.status(200).send({
				data: dataOut,
				msg: "Curriculum details found successfully"
			});

		} catch (error) {
			log(logEnum.error, `Error getting getting started details: ${error}`);
			return res.status(403).send({
				data: [],
				msg: `Error getting getting started details`
			});
		}
	});

	// get curriculum list for class Id
	router.get('/get-curriculum/:classId', async (req, res) => {
		const { classId } = req.params;
		try {
			const [rows] = await sqldb.exec("get_folder_id_for_curriculum", classId);

			if (rows.length) {
				const items = await Box.getBoxDataById(rows[0].folder_path);
				items.entries = items.entries.filter(e => e.name !== "desc.json");

				return res.status(200).send({
					data: items,
					msg: "Curriculum List found successfully"
				});
			} else {
				return res.status(200).send({
					data: [],
					msg: "No curriculum found"
				});
			}
		} catch (error) {
			log(logEnum.error, `Error getting curriculum list: ${error}`);
			return res.status(403).send({
				data: [],
				msg: `Error getting curriculum list`
			});
		}
	});

	// get list of items in a folder
	router.get('/get-curriculum-by-folder-id/:folderId', async (req, res) => {
		const { folderId } = req.params;

		try {
			const items = await Box.getBoxDataById(folderId);
			return res.status(200).send({
				data: items,
				msg: "Files found successfully"
			});
		} catch (error) {
			console.error(`Error getting list: ${error}`);
			return res.status(403).send({
				data: [],
				msg: `Error getting list`
			});
		}
	});

	// get embed url for box file
	router.get('/get-embed-url/:id', async (req, res) => {
		const id = req.params.id;
		const { classId, action, fileName } = req.query;
		const { orgId, sessionId } = req.user;
		const currentUserId = req.user.uid;

		try {
			const embedLink = await Box.getEmbedLink(id);

			const record = [{
				"Dimensions": [
					{ "Name": "org_id", "Value": orgId },
					{ "Name": "class_id", "Value": classId },
					{ "Name": "name", "Value": fileName },
					{ "Name": "box_id", "Value": id },
					{ "Name": "user_id", "Value": currentUserId },
					{ "Name": "session_id", "Value": sessionId }
				],
				"MeasureName": "action",
				"MeasureValue": action,
				"MeasureValueType": "VARCHAR",
				"Time": String(Date.now()),
				"TimeUnit": "MILLISECONDS"
			}];

			validateAndWriteRecord(record, res);
			return res.status(200).send(embedLink);
		} catch (error) {
			log(logEnum.error, `Error getting link: ${error}`);
			return res.status(403).send();
		}
	});

	// get download file url from box
	router.get('/get-download-file-url/:folderId', async (req, res) => {
		const { folderId } = req.params;
		const { classId, action, fileName } = req.query;
		const { orgId, sessionId } = req.user;
		const currentUserId = req.user.uid;

		try {
			const downloadLink = await Box.getDownloadFileLink(folderId);

			const record = [{
				"Dimensions": [
					{ "Name": "org_id", "Value": orgId },
					{ "Name": "class_id", "Value": classId },
					{ "Name": "name", "Value": fileName },
					{ "Name": "box_id", "Value": folderId },
					{ "Name": "user_id", "Value": currentUserId },
					{ "Name": "session_id", "Value": sessionId }
				],
				"MeasureName": "action",
				"MeasureValue": action,
				"MeasureValueType": "VARCHAR",
				"Time": String(Date.now()),
				"TimeUnit": "MILLISECONDS"
			}];

			validateAndWriteRecord(record, res);
			return res.status(200).send(downloadLink);
		} catch (error) {
			log(logEnum.error, `Error getting link: ${error}`);
			return res.status(403).send();
		}
	});

	// get download folder url from box
	router.post('/get-download-folder-url/:folderId', async (req, res) => {
		const { folderId } = req.params;
		const { classId, action, folderName } = req.query;
		const { orgId, sessionId } = req.user;
		const currentUserId = req.user.uid;

		try {
			const downloadLink = await Box.getDownloadFolderLink(folderId, folderName);

			const record = [{
				"Dimensions": [
					{ "Name": "org_id", "Value": orgId },
					{ "Name": "class_id", "Value": classId },
					{ "Name": "name", "Value": folderName },
					{ "Name": "box_id", "Value": folderId },
					{ "Name": "user_id", "Value": currentUserId },
					{ "Name": "session_id", "Value": sessionId }
				],
				"MeasureName": "action",
				"MeasureValue": action,
				"MeasureValueType": "VARCHAR",
				"Time": String(Date.now()),
				"TimeUnit": "MILLISECONDS"
			}];

			validateAndWriteRecord(record, res);
			return res.status(200).send(downloadLink);
		} catch (error) {
			log(logEnum.error, `Error getting link: ${error}`);
			return res.status(403).send();
		}
	});

	// get all zoho ticket
	router.get('/get-all-ticket', async (req, res) => {
		let user = req.user;
		user.getUserRecord(async (err, record) => {
			if (err) {
				log(logEnum.error, "user not found: " + JSON.stringify(err));
			} else {
				try {
					const ticketList = await ZohoDesk.getTickets();
					let fillteredList = ticketList.data.filter(ele => ele.email == record.userEmail);
					return res.status(200).send({
						data: fillteredList,
						msg: 'All ticket fetch successfully.'
					});
				} catch (error) {
					log(logEnum.error, `Error getting all ticket: ${error.response}`);
					return res.status(403).send({
						data: [],
						msg: 'Data not found.'
					});
				}
			}
		});
	});

	// get zoho ticket by ticketId
	router.get('/get-thread/:ticketid/:threadId', async (req, res) => {
		const { ticketid, threadId } = req.params;

		if (!checkPermissionsExist(req, functions.can_create_support_ticket)) {
			return sendPermissionErrorResponse(res);
		}

		try {
			const thread = await ZohoDesk.getThreadByThreadId(ticketid, threadId);

			return res.status(200).send({
				data: { ...thread },
				msg: 'Thread fetch successfully.'
			});
		} catch (error) {
			log(logEnum.error, `Error getting thread: ${error.response}`);
			return res.status(403).send({
				data: [],
				msg: 'Data not found.'
			});
		}
	});

	// get zoho ticket by ticketId
	router.get('/get-ticket/:ticketid', async (req, res) => {
		const { ticketid } = req.params;

		if (!checkPermissionsExist(req, functions.can_create_support_ticket)) {
			return sendPermissionErrorResponse(res);
		}

		try {
			const ticket = await ZohoDesk.getTicketById(ticketid);
			const attachments = await ZohoDesk.getAttachmentListTicket(ticketid);
			const threads = await ZohoDesk.getThreadListByTicketId(ticketid);

			return res.status(200).send({
				data: { ...ticket, attachments: attachments.data, threads: threads.data },
				msg: 'Ticket fetch successfully.'
			});
		} catch (error) {
			log(logEnum.error, `Error getting ticket: ${error.response}`);
			return res.status(403).send({
				data: [],
				msg: 'Data not found.'
			});
		}
	});

	router.get('/get-zoho-file', async (req, res) => {
		const { url } = req.query;

		try {
			const response = await axios.get(url, {
				headers: {
					'Authorization': ZohoDesk.apiToken,
					'orgId': ZohoDesk.orgId,
				},
				responseType: 'stream',
			});

			res.setHeader('Content-Type', response.headers['content-type']);

			return response.data.pipe(res);
		} catch (error) {
			log(logEnum.error, `Failed to fetch attachment: ${error.message}`);
			return res.status(403).send({
				msg: 'Failed to fetch attachment.'
			});
		}
	});



	// get all zoho article
	router.get('/get-all-article', async (req, res) => {
		try {
			const articleList = await ZohoDesk.getArticles();
			return res.status(200).send({
				...articleList,
				msg: "All article fetch successfully."
			});
		} catch (error) {
			log(logEnum.error, `Error all article: ${error.response}`);
			return res.status(403).send({
				data: [],
				msg: 'Data not found.'
			});
		}
	});

	//get zoho article by articleId
	router.get('/get-article/:articleId', async (req, res) => {
		const id = req.params.articleId;
		try {
			const article = await ZohoDesk.getArticleById(id);
			return res.status(200).send({
				data: { ...article },
				msg: 'Article fetch successfully.'
			});
		} catch (error) {
			log(logEnum.error, `Error getting article: ${error.response}`);
			return res.status(403).send({
				data: [],
				msg: 'Data not found.'
			});
		}
	});

	// get all zoho category
	router.get('/get-all-category', async (req, res) => {
		try {
			const categoryList = await ZohoDesk.getCategories();
			return res.status(200).send({
				...categoryList,
				msg: "All category fetch successfully."
			});
		} catch (error) {
			log(logEnum.error, `Error getting category: ${error.response}`);
			return res.status(403).send({
				data: [],
				msg: 'Data not found.'
			});
		}
	});

	// create zoho ticket
	router.post('/create-ticket', upload.array('files', 5), async (req, res) => {
		const user = req.user;
		const currentUserOrgId = req.user.orgId;
		const { subject, description, classes, students } = req.body;
		const files = req.files;

		if (!checkPermissionsExist(req, functions.can_create_support_ticket)) {
			return sendPermissionErrorResponse(res);
		}

		// validate input data
		if (!subject || !description) {
			return res.status(403).send({
				msg: 'Subject and description are required!'
			});
		}

		// get user info
		user.getUserRecord(async (err, record) => {
			if (err) {
				log(logEnum.error, "user not found: " + JSON.stringify(err));
				return res.status(403).send({
					msg: 'Error creating Ticket'
				});
			} else {
				try {
					// get contact info from zoho, if exist
					let contact = await ZohoDesk.searchContact(record.userEmail);

					// create contact on zoho, if not exist
					if (!contact) {
						contact = await ZohoDesk.createContact(record);
					}

					// get org license data
					const [licenses] = await sqldb.exec("find_current_licenses_by_org_id", uuidToBytes(currentUserOrgId));

					const formattedLicenseData = licenses.map(license => {
						return {
							start_date: formatDate(license.start_date),
							end_date: formatDate(license.end_date),
							curriculum_id: license.curriculum_id,
							project_name: license.project_name,
							createdAt: formatDatetime(license.createdAt),
							licenses: license.licenses,
							kit_version: license.kit_version,
							package_version: license.package_version,
							license_id: license.license_id,
							license_code: license.license_code
						}
					});

					const ticketData = {
						subject: subject,
						description: description,
						cf: {
							cf_licensedata: licenses.length > 0 ? formattedLicenseData : [],
							cf_classlist: classes.length > 0 ? classes : [],
							cf_students: students.length > 0 ? students : [],
							cf_orgname: record.org_name,
							cf_orgcode: record.org_shortcode
						},
						email: record.userEmail,
						phone: record.phoneNumber,
						contactId: contact.id
					};

					// call zoho create ticket
					let response = await ZohoDesk.createTicket(ticketData);
					if (response.id && files) {
						for (const file of files) {
							await ZohoDesk.addAttachmentToTicket(response.id, file);
						}
					}
					return res.status(200).send({
						msg: 'Ticket created successfully.'
					});
				} catch (error) {
					log(logEnum.error, "Error in creating ticket: " + JSON.stringify(error.message));
					return res.status(403).send({
						msg: 'Error creating Ticket'
					});
				}
			}
		});
	});

	// create zoho ticket reply
	router.post('/create-ticket-reply', upload.array('files', 5), async (req, res) => {
		const user = req.user;
		const { ticketId, description, emailTo } = req.body;
		const files = req.files;

		if (!checkPermissionsExist(req, functions.can_create_support_ticket)) {
			return sendPermissionErrorResponse(res);
		}

		// validate input data
		if (!description) {
			return res.status(403).send({
				msg: 'RESPONSE_DESCRIPTION_MISSING'
			});
		}

		// get user info
		user.getUserRecord(async (err, record) => {
			if (err) {
				log(logEnum.error, "user not found: " + JSON.stringify(err));
				return res.status(403).send({
					msg: 'ERROR_SENDING_RESPONSE'
				});
			} else {
				try {
					let attachments = [];
					if (files) {
						for (const file of files) {
							const resp = await ZohoDesk.uploadFile(file);
							attachments.push(resp.id);
						}
					}

					// call zoho create ticket
					await ZohoDesk.createTicketReply(ticketId, description, record.userEmail, emailTo, attachments);
					return res.status(200).send({
						msg: 'RESPONSE_SENT_SUCCESSFULLY'
					});
				} catch (error) {
					log(logEnum.error, "Error creating ticket reply: " + JSON.stringify(error));
					return res.status(403).send({
						msg: 'ERROR_SENDING_RESPONSE'
					});
				}
			}
		});
	});

	//search zoho ticket by subject and user email
	router.get('/search-ticket', async (req, res) => {
		let user = req.user;

		if (!checkPermissionsExist(req, functions.can_create_support_ticket)) {
			return sendPermissionErrorResponse(res);
		}

		user.getUserRecord(async (err, record) => {
			if (err) {
				log(logEnum.error, "user not found: " + JSON.stringify(err));
				return res.status(403).send({
					data: [],
					msg: 'USER_FOUND_ERROR'
				});
			} else {
				try {
					if (!record.userEmail) {
						return res.status(404).send({
							data: [],
							msg: "EMAIL_MISSING"
						});
					}

					if (!record.isEmailVerified) {
						return res.status(404).send({
							data: [],
							msg: "EMAIL_UNVERIFIED"
						});
					}

					//getting ticket list
					const ticketList = await ZohoDesk.searchTicket(record.userEmail);
					if (ticketList) {
						return res.status(200).send({
							...ticketList,
							msg: "TICKETS_FOUND_SUCCESS"
						});
					}
					else {
						return res.status(200).send({
							data: [],
							msg: "TICKETS_NONE"
						});
					}
				} catch (error) {
					log(logEnum.error, `Error getting ticket: ${error.response}`);
					return res.status(403).send({
						data: [],
						msg: 'TICKETS_FOUND_ERROR'
					});
				}
			}
		});
	});

	//search zoho article by tag
	router.get('/search-article', async (req, res) => {
		try {
			const currentUserId = req.user.uid;

			const [result] = await sqldb.exec("get_tags_by_user_id", uuidToBytes(currentUserId));
			const tags = result[0].tags ? result[0].tags + ",student" : 'student';

			const articleList = await ZohoDesk.searchArticle(tags);
			return res.status(200).send({
				...articleList,
				msg: "All article fetch successfully."
			});
		} catch (error) {
			log(logEnum.error, `Error getting article: ${JSON.stringify(error)}`);
			return res.status(403).send({
				data: [],
				msg: 'Data not found.'
			});
		}
	});

	//search zoho article by tag for impersonating student
	router.get('/search-article/:projectLoginId', async (req, res) => {
		try {
			const user = req.user;
			let { projectLoginId } = req.params;

			// To check if current user can impersonate a student using its loginId
			user.canImpersonate(projectLoginId, async result => {
				if (result) {
					const tags = 'student';

					const articleList = await ZohoDesk.searchArticle(tags);
					return res.status(200).send({
						...articleList,
						msg: "All article fetch successfully."
					});
				} else {
					return res.status(401).send({
						data: [],
						msg: "unauthorized"
					});
				}
			});
		} catch (error) {
			log(logEnum.error, `Error getting article: ${JSON.stringify(error)}`);
			return res.status(403).send({
				data: [],
				msg: 'Data not found.'
			});
		}
	});

	router.put('/class/:classId/login-timer', async (req, res) => {
		const { login_timer } = req.body;
		const { classId } = req.params;

		if (!login_timer || isNaN(Number(login_timer)) || !classId) {
			return res.status(403).send({ error: true, message: 'INVALID_TIMER_VALUE' });
		}

		try {
			await sqldb.exec('update_login_timer', parseInt(classId, 10), parseFloat(login_timer));
			return res.status(200).send({ error: false, message: 'LOGIN_TIMER_UPDATED' });
		} catch (error) {
			log(logEnum.error, 'Error updating login timer:' + JSON.stringify(error));
			return res.status(403).send({ error: true, message: 'DATABASE_ERROR' });
		}

	});

	router.get('/firmware/:version/:build', async (req, res) => {
		const { version, build } = req.params;
	
		try {
			let bucketName = env.S3_BUCKET_FIRMWARE;
			let objectKey = `Released/${version}/${build}/tkr-firmware.bin.z`;
	
			let command = {
				Bucket: bucketName,
				Key: objectKey,
			};
	
			await GetS3Client().getObject(command, (err, data) => {
				if (err) throw err;
	
				const bodyStream = data.Body;
				res.set({
					"Content-Type": data.ContentType || "application/octet-stream",
					"Content-Length": data.ContentLength,
				});
	
				if (bodyStream instanceof stream.Readable) {
					return bodyStream.pipe(res);
				} else {
					return res.send(bodyStream);
				}
			});
		} catch (error) {
			log(logEnum.error, 'Error performing firmware get:' + JSON.stringify(error));
			return res.status(500).send({ error: true, message: 'DATABASE_ERROR' });
		}
	});

	router.get('/update-check/:fwVersion/:fwBuild/:hwType/:hwVersion', async (req, res) => {
		const { fwVersion, fwBuild, hwType, hwVersion } = req.params;

		log(logEnum.info, 'Update check', fwVersion, fwBuild, hwType, hwVersion);

		try {
			let newVersion = await sqldb.exec('get_firmware_update', fwVersion, fwBuild, parseInt(hwType), parseInt(hwVersion), uuidToBytes(req.user.orgId));
			log(logEnum.info, "Update check", newVersion);

			let body = {};
			if (newVersion[0].length > 0) {
				let toVersion = newVersion[0][0].to_version;
				let url = toVersion + '/' + fwBuild;

				body = {
					new_version: toVersion,
					firmware_url: url
				};
			}
			return res.status(200).send(body);

		} catch (error) {
			log(logEnum.error, 'Error performing update check:' + JSON.stringify(error));
			return res.status(500).send({ error: true, message: 'DATABASE_ERROR' });
		}
	});

	router.put('/mod-progress/:modId/:classId', async (req, res) => {
		let { modId, classId } = req.params;
		const currentUserId = req.user.uid;
		if (classId === "null") {
			classId = null;
		}
		try {
			const count = req.body.times_viewed;

			log(logEnum.info, "Saving mod progress", modId, classId, currentUserId, count);

			await sqldb.exec('mod_views_set', uuidToBytes(currentUserId), classId, modId, count);
			return res.status(200).send("ok");

		} catch (error) {
			log(logEnum.error, 'Error setting progress:' + JSON.stringify(error));
			return res.status(500).send({ error: true, message: 'DATABASE_ERROR' });
		}
	});

	router.get('/mod-progress/:classId', async (req, res) => {
		let { classId } = req.params;
		if (classId === "null") {
			classId = null;
		}
		const currentUserId = req.user.uid;

		log(logEnum.info, "Getting progress", classId, currentUserId);

		try {
			let [rows] = await sqldb.exec('mod_class_get', uuidToBytes(currentUserId), classId);
			let body = {};
			if (rows.length > 0) {
				for (const row of rows) {
					let modId = row.mod_id;
					let count = row.times_viewed;
					body[modId] = { times_viewed: count };
				}
			};
			return res.status(200).send({
				data: body,
				msg: "Progress fetched sucessfully"
			});

		} catch (error) {
			log(logEnum.error, 'Error fetching progress:' + JSON.stringify(error));
			return res.status(500).send({ error: true, message: 'DATABASE_ERROR' });
		}
	});

	// get timezone list
	router.get('/get-timezone-list', async (req, res) => {
		try {
			const [rows] = await sqldb.exec("list_timezones");

			return res.status(200).send({
				data: rows,
				msg: "Timezone List found successfully"
			});
		} catch (error) {
			log(logEnum.error, `Error fetching timezone list: ${error}`);
			return res.status(403).send({
				data: {},
				msg: `Error fetching timezone list`
			});
		}
	});

	// post front end log to timestream
	router.post('/post-frontend-log', async (req, res) => {
		const userId = req.user.uid;
		const hostName = req.hostname;

		const { logs } = req.body;

		// Checking if it's an array or not
		if (!Array.isArray(logs) || logs.length === 0) {
			return res.status(422).send({ msg: 'Invalid log data' });
		}

		// Fetching valid only logs
		const validLogs = logs.filter(({ message, type }) =>
			typeof message === 'string' && typeof type === 'string'
		);

		if (validLogs.length === 0) {
			return res.status(422).send({ msg: 'No valid logs to process' });
		}

		try {
			await frontEndLog(validLogs, userId, hostName);

			return res.status(200).send({ msg: 'Logs batched successfully' });
		} catch (error) {
			return res.status(403).send({ msg: 'Error logging messages' });
		}
	});

	function analyticsRoute(req, res) {
		let data = req.body;
		let user = req.user;

		Analytics.addRunEvent(req, user, data);

		return res.status(200).send("ok");
	}

	router.put("/analytics/run", analyticsRoute);
	router.put("/stats/run", analyticsRoute); // ad blockers see analytics

	// failed api request
	router.use((req, res, next) => {
		return res.status(404).send("bad request");
	});

	var api = express.Router();
	api.use('/api', router);

	return api;
}

module.exports = configureApi;
