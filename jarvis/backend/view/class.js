// class.js
const { log } = require('../util/logger.js');
const express = require('express');
const checkAuthentication = require('../middleware/checkAuthentication.js');
const { logEnum, functions } = require('../util/constants.js');
const checkAccess = require('../util/checkAccess.js');
const uuidToBytes = require('../util/uuidToBytes.js');
const getAccountPermissions = require('../util/getAccountPermissions.js');
const User = require("../model/user.js");

function configureClassRoutes(sqldb) {

	var router = express.Router();

	// runs as a middleware for all class api's
	router.use(checkAuthentication, async (req, res, next) => {
		try {
			// check if org & user are active
			const isError = await checkAccess(sqldb, req.user.uid);
			if (isError) {
				throw Error(isError);
			}

			// get account permissions
			const accountPermissions = await getAccountPermissions(sqldb, req.user.uid);
			const isTeacher = accountPermissions.includes(functions.view_manage_classes);
			if (!isTeacher) {
				throw Error("PERMISSION_DENIED");
			}

			return next();
		} catch (error) {
			log(logEnum.error, "/class verification error " + error);
			return res.redirect("/dashboard");
		}
	});

	// render create class
	router.use('/new', async (req, res) => {
		return res.render('class_create', {
			"CLASS_INFO": "null"
		});
	});
	
	router.use('/:classId/lesson-viewer', checkAuthentication, async (req, res) => {
		return res.render('lesson-viewer');
	});

	// render update class
	router.use('/edit/:classId', async (req, res) => {
		try {
			const user = req.user;
			const classId = Number(req.params.classId);

			const [classInfo] = await sqldb.exec('class_for_teacher', uuidToBytes(user.uid), classId);

			return res.render('class_create', {
				"CLASS_INFO": JSON.stringify(classInfo[0])
			});
		} catch (error) {
			log(logEnum.error, `Error editing class in catch: ${JSON.stringify(error)}`, req);
			return res.redirect("/dashboard?err=DB_ERR_005#Classes");
		}
	});

	// render class students screen
	router.use('/:classId/students', async (req, res) => {
		const user = req.user;
		const classId = Number(req.params.classId);

		const [classInfo] = await sqldb.exec('class_for_teacher', uuidToBytes(user.uid), classId);

		if (classInfo[0]) {
			const [roster] = await sqldb.exec('roster_for_class', classId);

			return res.render('class', {
				"CLASS_INFO": JSON.stringify(classInfo[0]),
				"ROSTER": JSON.stringify(roster)
			});
		} else {
			return res.redirect('/dashboard');
		}
	});

	// render curriculum
	router.use('/:classId/curriculum', async (req, res) => {
		const user = req.user;
		const classId = Number(req.params.classId);

		const [curriculum] = await sqldb.exec("get_folder_id_for_curriculum", classId);

		const [classInfo] = await sqldb.exec('class_for_teacher', uuidToBytes(user.uid), classId);
		const updatedClassInfo = curriculum[0] ? { ...classInfo[0], curriculumId: curriculum[0].folder_path } : { ...classInfo[0] };

		return res.render('curriculum', {
			"CLASS_INFO": JSON.stringify(updatedClassInfo)
		});
	});

	// render class-detail
	router.use('/:classId/details', async (req, res) => {
		const user = req.user;
		const classId = Number(req.params.classId);

		const [classInfo] = await sqldb.exec('class_for_teacher', uuidToBytes(user.uid), classId);

		return res.render('class-details', {
			"CLASS_INFO": JSON.stringify(classInfo[0])
		});
	});

	// render class-tools
	router.use('/:classId/tools', async (req, res) => {
		const user = req.user;
		const classId = Number(req.params.classId);

		const [classInfo] = await sqldb.exec('class_for_teacher', uuidToBytes(user.uid), classId);

		return res.render('tools', {
			"CLASS_INFO": JSON.stringify(classInfo[0]),
			'IMPERSONATE_LOGIN_ID': 'null'
		});
	});

	router.post('/create', async (req, res) => {
		const currentUserId = req.user.uid;
		const { classCode, className, projectId, classDuration, startDate, endDate } = req.body;

		try {
			// validate input data
			if (!className || className.length < 3) {
				return res.status(422).send({
					code: "CLASS_NAME_INVALID",
					status: false
				});
			} else if (!projectId) {
				return res.status(422).send({
					code: "PROJECT_TYPE_INVALID",
					status: false
				});
			} else if (!startDate) {
				return res.status(422).send({
					code: "INVALID_START_DATE",
					status: false
				});
			} else if (!endDate) {
				return res.status(422).send({
					code: "INVALID_END_DATE",
					status: false
				});
			} else if (!classCode || classCode.length !== 5) {
				return res.status(422).send({
					code: "CLASS_CODE_INVALID",
					status: false
				});
			}

			const [result] = await sqldb.exec(
				'create_teacher_class',
				classCode,
				className,
				projectId,
				classDuration,
				startDate,
				endDate,
				uuidToBytes(currentUserId)
			);

			if (result[0].status === 0) {
				log(logEnum.error, `Error creating class: ${result[0].code}, ${result[0].error_message}`);
				return res.status(422).send(result[0]);
			} else {
				return res.status(200).send(result[0]);
			}
		} catch (error) {
			log(logEnum.error, `Error creating class: ${error}`);
			return res.status(403).send({
				code: "ERROR_CREATE_CLASS",
				status: false
			});
		}
	});

	router.put('/update/:classId', async (req, res) => {
		const currentUserId = req.user.uid;
		const { classId } = req.params;
		const { classCode, className, classDuration, startDate, endDate } = req.body;

		try {
			// validate input data
			if (!classId || isNaN(classId)) {
				return res.status(422).send({
					code: "CLASS_ID_INVALID",
					status: false
				});
			} else if (!className || className.length < 3) {
				return res.status(422).send({
					code: "CLASS_NAME_INVALID",
					status: false
				});
			} else if (!startDate) {
				return res.status(422).send({
					code: "INVALID_START_DATE",
					status: false
				});
			} else if (!endDate) {
				return res.status(422).send({
					code: "INVALID_END_DATE",
					status: false
				});
			} else if (!classCode || classCode.length != 5) {
				return res.status(422).send({
					code: "CLASS_CODE_INVALID",
					status: false
				});
			}

			const [result] = await sqldb.exec(
				'edit_teacher_class',
				classId,
				classCode,
				className,
				classDuration,
				startDate,
				endDate,
				uuidToBytes(currentUserId)
			);

			if (result[0].status === 0) {
				log(logEnum.error, `Error updating class: ${result[0].code}, ${result[0].error_message}`);
				return res.status(422).send(result[0]);
			} else {
				return res.status(200).send(result[0]);
			}
		} catch (error) {
			log(logEnum.error, `Error updating class: ${error}`);
			return res.status(403).send({
				code: "ERROR_UPDATE_CLASS",
				status: false
			});
		}
	});

	router.delete("/delete/:classId", async (req, res) => {
		const currentUserId = req.user.uid;
		const currentUserOrgId = req.user.orgId;
		const { classId } = req.params;

		try {
			// validate input data
			if (!classId || isNaN(classId)) {
				return res.status(422).send({
					code: "CLASS_ID_INVALID",
					status: false,
				});
			}

			// delete from MySQL and get List of all users
			const result = await sqldb.exec(
				"delete_teacher_class",
				classId,
				uuidToBytes(currentUserId)
			);

			// get list of all users
			const deletedUserIds = result[1].map(row => row.deleted_ids);

			const user = new User(sqldb, currentUserId, currentUserOrgId);
			const workspace = user.getWorkspace();

			// delete from MongoDB
			await workspace.deleteDataByUserIds(deletedUserIds);

			if (result[0][0].status == 0) {
				return res.status(422).send(result[0][0].code);
			} else {
				return res.status(200).send(result[0][0].code);
			}
		} catch (error) {
			log(logEnum.error, `Error deleting class: ${error}`);
			return res.status(403).send({
				code: "ERROR_DELETE_CLASS",
				status: false,
			});
		}
	});

	return router;
}

module.exports = configureClassRoutes;
