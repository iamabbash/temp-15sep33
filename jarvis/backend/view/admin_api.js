// admin_api.js
const { log } = require("../util/logger.js");
const express = require("express");
const User = require("../model/user.js");
const uuidToBytes = require("../util/uuidToBytes.js");
const bytesToUuid = require("../util/bytesToUuid.js");
const checkAdmin = require("../util/checkAdmin.js");
const checkAccess = require("../util/checkAccess.js");
const Password = require("model/password.js");
const jwt = require("jsonwebtoken");
const {
	logEnum,
	roleTypes,
	functions,
	reportList,
} = require("../util/constants.js");
const {
	decodeToken,
	generateAuth0Token,
	encryptObject,
	decryptCode,
	formatDate,
} = require("../util/helperFuntion.js");
const {
	validateSingleLicense,
	validateBulkLicenseData,
} = require("../util/validator.js");
const multer = require("multer");
const xlsx = require("xlsx");
const moment = require("moment");
const validator = require("../util/validator.js");
const getAccountPermissions = require("../util/getAccountPermissions.js");
const nodeMailerClass = require("../util/nodemailer.js");
const GoogleService = require("../model/googleMap.js");
const { edwHandler } = require("../util/aws.js");

// Set up multer middleware to handle file uploads
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

/*
	API STATUS CODES
	200 - SUCCESS
	400 - BAD REQUEST
	401 - UNAUTHORIZED
	403 - API ERROR
	404 - NOT FOUND
	422 - VALIDATION ERROR
*/

function configureAdminApi(sqldb, userstore) {
	var router = express.Router();

	// runs as a middleware for all admin_api's
	router.use(async (req, res, next) => {
		try {
			// check if org & user are active
			const isError = await checkAccess(sqldb, req.user.uid);
			if (isError) {
				return res.status(401).send(isError);
			}
			const currentFunction = await decryptCode(req.headers["fnvalue"]);

			// check if user has admin access
			checkAdmin(sqldb, req, (isAdmin) => {
				if (isAdmin) {
					const { key, token } = decodeToken(
						req.headers["authorization"]
					);

					if (token == null) {
						return res.status(401).send("not signed in");
					}

					// verify jwt token
					jwt.verify(token, key, async (err, user) => {
						if (err) {
							return res.status(401).send("Not a valid token");
						}
						// get account permissions
						const accountPermissions = await getAccountPermissions(
							sqldb,
							user.id
						);
						// return if no permission found
						if (accountPermissions.length === 0) {
							sendPermissionErrorResponse(res);
						}

						// check if current api action is allowed or not
						if (accountPermissions.includes(currentFunction)) {
							req.user = user;
							req.permissions = accountPermissions;
							return next();
						} else {
							sendPermissionErrorResponse(res);
						}
					});
				} else {
					return res.status(401).send("not administrator");
				}
			});
		} catch (error) {
			log(logEnum.error, "/admin_api verification error " + error);
			return res.status(401).send(error);
		}
	});

	// check if permission exists
	checkPermissionsExist = (req, func) => {
		return req.permissions.includes(func);
	};

	// send permission error message with status code 412
	sendPermissionErrorResponse = (res) => {
		return res.status(412).send("PERMISSION_DENIED");
	};

	// data validation for current user
	validateDataAccess = async (req, orgId) => {
		const currentUserOrgId = req.user.orgId;
		if (req.permissions.includes(functions.view_all_organizations)) {
			// Permission level: Site Admin
			return true;
		} else if (
			req.permissions.includes(functions.view_created_organizations)
		) {
			// Permission level: Partner Admin
			const [result] = await sqldb.exec(
				"check_if_org_group_access",
				uuidToBytes(currentUserOrgId),
				uuidToBytes(orgId)
			);
			return result[0].isAllowed;
		} else if (
			req.permissions.includes(
				functions.view_admin_panel_for_own_organization
			)
		) {
			// Permission level: School Admin
			return currentUserOrgId === orgId;
		} else {
			// Permission level: None
			return false;
		}
	};



	// get report from EDW
	router.post("/get-report-data-by-session", async (req, res) => {
		const { orgIds } = req.body;
		try {
			if (!checkPermissionsExist(req, functions.view_admin_reporting)) {
				return sendPermissionErrorResponse(res);
			}

			if (!orgIds || !Array.isArray(orgIds) || orgIds.length === 0) {
				return res.status(422).send({
					data: [],
					msg: "Organization IDs required.",
				});
			}

			const rows = await edwHandler(orgIds);

			if (rows && rows.length) {
				return res.status(200).send({
					data: rows,
					msg: "Records fetched successfully.",
				});
			} else {
				return res.status(200).send({
					data: [],
					msg: "No records found.",
				});
			}
		} catch (error) {
			log(logEnum.error, "Error fetching records:", error);
			return res.status(403).send({
				data: [],
				msg: "Error fetching records.",
			});
		}
	});



	// get all organizations list
	router.get("/organizations", async (req, res) => {
		const currentUserId = req.user.id;
		const currentUserOrgId = req.user.orgId;

		try {
			let procName = "";
			let id = "";
			if (
				!checkPermissionsExist(req, functions.view_all_organizations) &&
				!checkPermissionsExist(
					req,
					functions.view_created_organizations
				)
			) {
				return sendPermissionErrorResponse(res);
			} else if (
				checkPermissionsExist(req, functions.view_all_organizations)
			) {
				procName = "list_organizations";
				id = uuidToBytes(currentUserId);
			} else if (
				checkPermissionsExist(req, functions.view_created_organizations)
			) {
				procName = "list_created_organizations";
				id = uuidToBytes(currentUserOrgId);
			}

			const [rows] = await sqldb.exec(procName, id);
			if (rows.length) {
				return res.status(200).send({
					data: rows,
					msg: "Organizations found successfully",
				});
			} else {
				return res.status(200).send({
					data: [],
					msg: "No organizations found",
				});
			}
		} catch (error) {
			log(logEnum.error, `Error getting organizations list: ${error}`);
			return res.status(403).send({
				data: [],
				msg: `Error getting organizations list`,
			});
		}
	});

	// create new organization
	router.post("/create-org", async (req, res) => {
		const { orgName, orgCode, startTime, endTime, orgAddress } = req.body;
		const currentUserOrgId = req.user.orgId;
		const currentUserId = req.user.id;

		try {
			if (!checkPermissionsExist(req, functions.manage_organizations)) {
				return sendPermissionErrorResponse(res);
			}

			// Validate input data
			if (!orgName || !orgCode) {
				return res.status(400).send("Name and shortcode are required");
			}

			const { lat, lng } = await GoogleService.getCoordinates(orgAddress);

			const timezone = await GoogleService.getTimezone(lat, lng);

			// Proceed with organization creation
			const [result] = await sqldb.exec(
				"create_organization",
				orgName,
				orgCode,
				startTime,
				endTime,
				timezone,
				orgAddress,
				uuidToBytes(currentUserOrgId),
				uuidToBytes(currentUserId)
			);

			if (result[0].status === 0) {
				return res.status(422).send(result[0]);
			} else {
				return res.status(200).send(result[0]);
			}
		} catch (error) {
			return res.status(400).send({ code: error.message });
		}
	});

	// update organization
	router.put("/update-org/:orgId", async (req, res) => {
		const orgId = req.params.orgId;
		const { orgName, orgCode, startTime, endTime, orgAddress } = req.body;
		const currentUserId = req.user.id;

		try {
			const isAllowed = await validateDataAccess(req, orgId);
			if (
				!checkPermissionsExist(req, functions.manage_organizations) ||
				!isAllowed
			) {
				return sendPermissionErrorResponse(res);
			}

			// Validate input data
			if (!orgName || !orgCode) {
				log(
					logEnum.error,
					`Error updating organization with ID ${orgId}: Name and shortcode are required`
				);
				return res.status(403).send("Name and shortcode are required");
			}

			const { lat, lng } = await GoogleService.getCoordinates(orgAddress);

			const timezone = await GoogleService.getTimezone(lat, lng);

			// Proceed with organization update
			const [result] = await sqldb.exec(
				"update_organization",
				uuidToBytes(orgId),
				orgName,
				orgCode,
				startTime,
				endTime,
				timezone,
				orgAddress,
				uuidToBytes(currentUserId)
			);

			if (result[0].status == 0) {
				return res.status(422).send(result[0]);
			} else {
				return res.status(200).send(result[0]);
			}
		} catch (error) {
			log(
				logEnum.error,
				`Error updating organization with ID ${orgId}: ${error.message}`
			);
			return res.status(403).send({ code: error.message });
		}
	});

	// delete organization by orgId (created in last 30 mins)
	router.delete("/delete-org/:orgId", async (req, res) => {
		const currentUserId = req.user.id;
		const currentUserOrgId = req.user.orgId;
		const { orgId } = req.params;

		try {
			// Allow only site_admins
			if (
				!checkPermissionsExist(req, functions.view_all_organizations) &&
				!checkPermissionsExist(req, functions.manage_organizations)
			) {
				return sendPermissionErrorResponse(res);
			}

			// validate input data
			if (!orgId) {
				return res.status(422).send({
					code: "ORG_ID_INVALID",
					status: false,
				});
			}

			// delete from MySQL and get List of all users
			const result = await sqldb.exec(
				"delete_org",
				uuidToBytes(orgId),
				uuidToBytes(currentUserId)
			);

			if (result[0][0].status == 0) {
				return res.status(422).send(result[0][0].code);
			}

			// get list of all users
			const deletedUserIds = result[1].map((row) => row.deleted_ids);

			const user = new User(sqldb, currentUserId, currentUserOrgId);
			const workspace = user.getWorkspace();

			// delete from MongoDB
			await workspace.deleteDataByUserIds(deletedUserIds);

			return res.status(200).send(result[0][0].code);
		} catch (error) {
			log(logEnum.error, `Error deleting org: ${error}`);
			return res.status(403).send({
				code: "ORG_DELETE_FAILURE",
				status: false,
			});
		}
	});

	// get organization summary
	router.get("/organization-summary/:orgId", async (req, res) => {
		const orgId = req.params.orgId;

		try {
			const isAllowed = await validateDataAccess(req, orgId);
			if (!isAllowed) {
				return sendPermissionErrorResponse(res);
			}
			const [summary] = await sqldb.exec(
				"organization_user_summary",
				uuidToBytes(orgId)
			);

			return res.status(200).send({
				data: summary[0],
				msg: "Organization summary found successfully",
			});
		} catch (error) {
			log(
				logEnum.error,
				`Error fetching summary for organization ID ${orgId}: ${error}`
			);
			return res.status(403).send({
				data: {},
				msg: `Error fetching summary for organization ID ${orgId}`,
			});
		}
	});

	// block/unblock organization
	router.put("/block-organization/:orgId", async (req, res) => {
		const orgId = req.params.orgId;
		const isBlocked = req.body.isBlocked;
		const currentUserId = req.user.id;

		try {
			const isAllowed = await validateDataAccess(req, orgId);
			if (
				!checkPermissionsExist(req, functions.manage_organizations) ||
				!isAllowed
			) {
				return sendPermissionErrorResponse(res);
			}

			await sqldb.exec(
				"update_organization_blocked_status",
				uuidToBytes(orgId),
				uuidToBytes(currentUserId),
				isBlocked
			);
			return res
				.status(200)
				.send("Organization blocked status updated successfully");
		} catch (error) {
			log(
				logEnum.error,
				`Error updating blocked status for organization ID ${orgId}: ${error}`
			);
			return res
				.status(403)
				.send(
					`Error updating blocked status for organization ID ${orgId}: ${error}`
				);
		}
	});

	// archive/unarchive organization
	router.put("/archive-organization/:orgId", async (req, res) => {
		const orgId = req.params.orgId;
		const isArchived = req.body.isArchived;
		const currentUserId = req.user.id;

		try {
			const isAllowed = await validateDataAccess(req, orgId);
			if (
				!checkPermissionsExist(req, functions.manage_organizations) ||
				!isAllowed
			) {
				return sendPermissionErrorResponse(res);
			}

			await sqldb.exec(
				"update_organization_archived_status",
				uuidToBytes(orgId),
				uuidToBytes(currentUserId),
				isArchived
			);
			return res
				.status(200)
				.send("Organization archived status updated successfully");
		} catch (error) {
			log(
				logEnum.error,
				`Error updating archived status for organization ID ${orgId}: ${error}`
			);
			return res
				.status(403)
				.send(
					`Error updating archived status for organization ID ${orgId}: ${error}`
				);
		}
	});

	// get all licenses
	router.get("/all-licenses", async (req, res) => {
		try {
			if (!checkPermissionsExist(req, functions.view_all_license)) {
				return sendPermissionErrorResponse(res);
			}

			const [licenses] = await sqldb.exec("find_all_licenses");
			if (licenses.length) {
				return res.status(200).send({
					data: licenses,
					msg: "All Licenses found successfully",
				});
			} else {
				return res.status(200).send({
					data: [],
					msg: "No license found",
				});
			}
		} catch (error) {
			log(logEnum.error, `Error fetching licenses: ${error}`);
			return res.status(403).send({
				data: [],
				msg: `Error fetching licenses`,
			});
		}
	});

	// get current license
	router.get("/get-current-licenses", async (req, res) => {
		try {
			if (!checkPermissionsExist(req, functions.view_licence_reports)) {
				return sendPermissionErrorResponse(res);
			}

			const [licenses] = await sqldb.exec("find_current_licenses");
			if (licenses.length) {
				return res.status(200).send({
					data: licenses,
					msg: "Current Licenses found successfully",
				});
			} else {
				return res.status(200).send({
					data: [],
					msg: "No active license found",
				});
			}
		} catch (error) {
			log(logEnum.error, `Error fetching current licenses: ${error}`);
			return res.status(403).send({
				data: [],
				msg: `Error fetching current licenses`,
			});
		}
	});

	// get overlimit license
	router.get("/get-overlimit-licenses", async (req, res) => {
		try {
			if (!checkPermissionsExist(req, functions.view_licence_reports)) {
				return sendPermissionErrorResponse(res);
			}

			const [licenses] = await sqldb.exec("find_overlimit_licenses");
			if (licenses.length) {
				return res.status(200).send({
					data: licenses,
					msg: "Overlimit Licenses found successfully",
				});
			} else {
				return res.status(200).send({
					data: [],
					msg: "No overlimit licenses found",
				});
			}
		} catch (error) {
			log(logEnum.error, `Error fetching overlimit licenses: ${error}`);
			return res.status(403).send({
				data: [],
				msg: `Error fetching overlimit licenses`,
			});
		}
	});

	// get expired license
	router.get("/get-expired-licenses", async (req, res) => {
		try {
			if (!checkPermissionsExist(req, functions.view_licence_reports)) {
				return sendPermissionErrorResponse(res);
			}

			const [licenses] = await sqldb.exec("find_expired_licenses");
			if (licenses.length) {
				return res.status(200).send({
					data: licenses,
					msg: "Expired Licenses found successfully",
				});
			} else {
				return res.status(200).send({
					data: [],
					msg: "No expired licenses found",
				});
			}
		} catch (error) {
			log(logEnum.error, `Error fetching expired licenses: ${error}`);
			return res.status(403).send({
				data: [],
				msg: `Error fetching licenses`,
			});
		}
	});

	// get unlicensed organization
	router.get("/get-unlicensed-organization", async (req, res) => {
		try {
			if (!checkPermissionsExist(req, functions.view_licence_reports)) {
				return sendPermissionErrorResponse(res);
			}

			const [orgs] = await sqldb.exec("find_unlicensed_organizations");
			if (orgs.length) {
				return res.status(200).send({
					data: orgs,
					msg: "Unlicensed organizations found successfully",
				});
			} else {
				return res.status(200).send({
					data: [],
					msg: "No unlicensed organization found",
				});
			}
		} catch (error) {
			log(
				logEnum.error,
				`Error fetching unlicensed organization: ${error}`
			);
			return res.status(403).send({
				data: [],
				msg: `Error fetching unlicensed organization`,
			});
		}
	});

	// email license reports
	router.post("/email-license-reports/:reportName", async (req, res) => {
		const { reportName } = req.params;

		try {
			if (!checkPermissionsExist(req, functions.manage_report_users)) {
				return sendPermissionErrorResponse(res);
			}

			const [reportUsersList] = await sqldb.exec("list_report_users");

			// send error if not report users found
			if (reportUsersList.length == 0) {
				return res.status(404).send("NO_REPORT_USERS");
			}

			// Create a new workbook
			const workbook = xlsx.utils.book_new();

			// get current licenses
			if (
				reportName == reportList.all ||
				reportName == reportList.currentLicense
			) {
				const [currentLicenses] = await sqldb.exec(
					"find_current_licenses"
				);
				const currentLicenseHeaderList = [
					"LICENSE_ID",
					"PROJECT_TYPE",
					"ORGANIZATION",
					"START_DATE",
					"END_DATE",
					"PURCHASE_DATE",
					"LICENSE_PURCHASED",
					"LICENSE_USED",
				];
				const formattedCurrentLicenses = currentLicenses.map((ele) => ({
					LICENSE_ID: ele.license_code,
					PROJECT_TYPE: ele.project_name,
					ORGANIZATION: ele.org_name,
					START_DATE: formatDate(ele.start_date),
					END_DATE: formatDate(ele.end_date),
					PURCHASE_DATE: formatDate(ele.createdAt),
					LICENSE_PURCHASED: ele.licenses,
					LICENSE_USED: ele.license_used,
				}));

				const currentLicenseSheet = currentLicenses.length
					? xlsx.utils.json_to_sheet(formattedCurrentLicenses)
					: xlsx.utils.aoa_to_sheet([currentLicenseHeaderList]);
				currentLicenseSheet["!cols"] = [
					20, 20, 20, 20, 20, 20, 20, 20,
				].map((width) => ({ width }));
				workbook.SheetNames.push("Current_Licenses");
				workbook.Sheets["Current_Licenses"] = currentLicenseSheet;
			}

			// get overlimit licenses
			if (
				reportName == reportList.all ||
				reportName == reportList.overLimitlicense
			) {
				const [overlimitLicenses] = await sqldb.exec(
					"find_overlimit_licenses"
				);
				const overlimitLicenseHeaderList = [
					"LICENSE_ID",
					"PROJECT_TYPE",
					"ORGANIZATION",
					"START_DATE",
					"END_DATE",
					"PURCHASE_DATE",
					"LICENSE_PURCHASED",
					"LICENSE_USED",
				];
				const formattedOverlimitLicenses = overlimitLicenses.map(
					(ele) => ({
						LICENSE_ID: ele.license_code,
						PROJECT_TYPE: ele.project_name,
						ORGANIZATION: ele.org_name,
						START_DATE: formatDate(ele.start_date),
						END_DATE: formatDate(ele.end_date),
						PURCHASE_DATE: formatDate(ele.createdAt),
						LICENSE_PURCHASED: ele.license_purchased,
						LICENSE_USED: ele.license_used,
					})
				);

				const overlimitLicenseSheet = overlimitLicenses.length
					? xlsx.utils.json_to_sheet(formattedOverlimitLicenses)
					: xlsx.utils.aoa_to_sheet([overlimitLicenseHeaderList]);
				overlimitLicenseSheet["!cols"] = [
					20, 20, 20, 20, 20, 20, 20, 20,
				].map((width) => ({ width }));
				workbook.SheetNames.push("Overlimit_Licenses");
				workbook.Sheets["Overlimit_Licenses"] = overlimitLicenseSheet;
			}

			// get expired licenses
			if (
				reportName == reportList.all ||
				reportName == reportList.expiredLicense
			) {
				const [expiredLicenses] = await sqldb.exec(
					"find_expired_licenses"
				);
				const expiredLicenseHeaderList = [
					"LICENSE_ID",
					"PROJECT_TYPE",
					"ORGANIZATION",
					"START_DATE",
					"END_DATE",
					"PURCHASE_DATE",
					"LICENSE_PURCHASED",
				];
				const formattedExpiredLicenses = expiredLicenses.map((ele) => ({
					LICENSE_ID: ele.license_code,
					PROJECT_TYPE: ele.project_name,
					ORGANIZATION: ele.org_name,
					START_DATE: formatDate(ele.start_date),
					END_DATE: formatDate(ele.end_date),
					PURCHASE_DATE: formatDate(ele.createdAt),
					LICENSE_PURCHASED: ele.licenses,
				}));

				const expiredLicenseSheet = expiredLicenses.length
					? xlsx.utils.json_to_sheet(formattedExpiredLicenses)
					: xlsx.utils.aoa_to_sheet([expiredLicenseHeaderList]);
				expiredLicenseSheet["!cols"] = [20, 20, 20, 20, 20, 20, 20].map(
					(width) => ({ width })
				);
				workbook.SheetNames.push("Expired_Licenses");
				workbook.Sheets["Expired_Licenses"] = expiredLicenseSheet;
			}

			// get unlicensed organizations
			if (
				reportName == reportList.all ||
				reportName == reportList.unLicenseOrganization
			) {
				const [unlicensedOrganizations] = await sqldb.exec(
					"find_unlicensed_organizations"
				);
				const unlicensedOrganizationsHeaderList = [
					"ORGANIZATION_NAME",
					"ORGANIZATION_CODE",
					"LAST_LICENSE_EXPIRE",
					"CREATED_BY",
				];
				const formattedUnlicensedOrganizations =
					unlicensedOrganizations.map((ele) => ({
						ORGANIZATION_NAME: ele.org_name,
						ORGANIZATION_CODE: ele.org_shortcode,
						LAST_LICENSE_EXPIRE: formatDate(ele.last_date),
						CREATED_BY: ele.created_by_org_name,
					}));

				const unlicenseOrganizationSheet =
					unlicensedOrganizations.length
						? xlsx.utils.json_to_sheet(
							formattedUnlicensedOrganizations
						)
						: xlsx.utils.aoa_to_sheet([
							unlicensedOrganizationsHeaderList,
						]);
				unlicenseOrganizationSheet["!cols"] = [20, 20, 20, 20].map(
					(width) => ({ width })
				);
				workbook.SheetNames.push("Unlicensed_Organizations");
				workbook.Sheets["Unlicensed_Organizations"] =
					unlicenseOrganizationSheet;
			}

			// set data as excel buffer
			const buffer = xlsx.write(workbook, {
				type: "buffer",
				bookType: "xlsx",
			});

			nodeMailerClass.sendReportEmail(reportUsersList, buffer);
			return res.status(200).send("EMAIL_SENT_SUCCESSFULLY");
		} catch (error) {
			log(logEnum.error, `Error mailing report ${error}`);
			return res.status(403).send({
				message: `ERROR_EMAILING_REPORT`,
			});
		}
	});

	// get licenses by organization ID
	router.get("/licenses/:orgId", async (req, res) => {
		const { orgId } = req.params;

		try {
			const isAllowed = await validateDataAccess(req, orgId);
			if (
				!checkPermissionsExist(req, functions.view_licenses) ||
				!isAllowed
			) {
				return sendPermissionErrorResponse(res);
			}

			const [licenses] = await sqldb.exec(
				"find_licenses_by_org_id",
				uuidToBytes(orgId)
			);
			if (licenses.length) {
				return res.status(200).send({
					data: licenses,
					msg: "Licenses found successfully",
				});
			} else {
				return res.status(200).send({
					data: [],
					msg: "No license found",
				});
			}
		} catch (error) {
			log(
				logEnum.error,
				`Error fetching licenses for organization ID ${orgId}: ${error}`
			);
			return res.status(403).send({
				data: [],
				msg: `Error fetching licenses for organization ID ${orgId}`,
			});
		}
	});

	// get license by project type
	router.get(
		"/license-by-project-type/:orgId/:projectId",
		async (req, res) => {
			const { orgId, projectId } = req.params;

			try {
				const isAllowed = await validateDataAccess(req, orgId);
				if (
					!checkPermissionsExist(req, functions.view_licenses) ||
					!isAllowed
				) {
					return sendPermissionErrorResponse(res);
				}

				const [licenses] = await sqldb.exec(
					"license_by_project_type",
					uuidToBytes(orgId),
					projectId
				);
				if (licenses.length) {
					return res.status(200).send({
						data: licenses,
						msg: "Licenses found successfully",
					});
				} else {
					return res.status(200).send({
						data: [],
						msg: "No license found",
					});
				}
			} catch (error) {
				log(logEnum.error, `Error fetching licenses: ${error}`);
				return res.status(403).send({
					data: [],
					msg: `Error fetching licenses`,
				});
			}
		}
	);

	// get license summary for specific organization
	router.get("/get-license-summary/:orgId", async (req, res) => {
		const orgId = req.params.orgId;

		try {
			const isAllowed = await validateDataAccess(req, orgId);
			if (
				!checkPermissionsExist(req, functions.view_licenses) ||
				!isAllowed
			) {
				return sendPermissionErrorResponse(res);
			}

			// check if organization ID is provided
			if (!orgId) {
				return res.status(400).send({
					data: [],
					msg: "Organization ID is required",
				});
			}

			const [rows] = await sqldb.exec(
				"get_license_summary",
				uuidToBytes(orgId)
			);
			return res.status(200).send({
				data: rows,
				msg: "License summary found successfully",
			});
		} catch (error) {
			log(logEnum.error, `Error getting license summary: ${error}`);
			return res.status(403).send({
				data: [],
				msg: `Error getting license summary for organization ID ${orgId}`,
			});
		}
	});

	// API NOT IN USE
	// get licenses by organizationId & licenseId
	router.get("/licenses/:orgId/:licenseId", async (req, res) => {
		const { orgId, licenseId } = req.params;

		try {
			const isAllowed = await validateDataAccess(req, orgId);
			if (
				!checkPermissionsExist(req, functions.view_licenses) ||
				!isAllowed
			) {
				return sendPermissionErrorResponse(res);
			}

			const [License] = await sqldb.exec(
				"find_license_by_orgId_and_licenseId",
				uuidToBytes(orgId),
				licenseId
			);
			if (License.length) {
				return res.status(200).send({
					data: License[0],
					msg: "License found successfully",
				});
			} else {
				return res.status(200).send({
					data: {},
					msg: "license not found",
				});
			}
		} catch (error) {
			log(
				logEnum.error,
				`Error fetching license for organization ID ${orgId} & license ID ${licenseId}: ${error}`
			);
			return res.status(403).send({
				data: {},
				msg: `Error fetching license for organization ID ${orgId} & license ID ${licenseId}`,
			});
		}
	});

	// create new license
	router.post("/set-license/:orgId/:licenseId?", async (req, res) => {
		const { orgId, licenseId } = req.params;
		const {
			projectId,
			startDate,
			endDate,
			numLicense,
			licenseCode,
			packageVersion,
			kitVersion,
			curriculumId,
			isConsumable,
		} = req.body;

		try {
			const isAllowed = await validateDataAccess(req, orgId);
			if (
				(!checkPermissionsExist(req, functions.update_licenses) &&
					licenseId) ||
				!isAllowed
			) {
				return sendPermissionErrorResponse(res);
			} else if (
				(!checkPermissionsExist(req, functions.create_licenses) &&
					!licenseId) ||
				!isAllowed
			) {
				return sendPermissionErrorResponse(res);
			}

			// send error with message
			function sendError(errCode) {
				return res.status(403).send(errCode);
			}

			const errorCode = await validateSingleLicense(
				orgId,
				projectId,
				startDate,
				endDate,
				numLicense
			);
			if (errorCode) {
				log(logEnum.error, `Error setting license: ${errorCode}`);
				return sendError(errorCode);
			}

			// to check of orgnization exist
			const [organization] = await sqldb.exec(
				"find_organization_by_id",
				uuidToBytes(orgId)
			);
			if (organization.length == 0) {
				return sendError("ORGANIZATION_NOT_FOUND");
			}

			// validate curriculum belong to correct project type
			if (curriculumId) {
				const [isValid] = await sqldb.exec(
					"validate_curriculum",
					projectId,
					curriculumId
				);
				if (isValid[0].status == 0) {
					return sendError(isValid[0].code);
				}
			}

			let result;

			if (licenseId) {
				// Update license procedure called
				result = await sqldb.exec(
					"update_license",
					licenseId,
					uuidToBytes(orgId),
					projectId,
					startDate,
					endDate,
					numLicense,
					licenseCode,
					packageVersion,
					kitVersion,
					curriculumId,
					isConsumable
				);
			} else {
				// Create license procedure called
				result = await sqldb.exec(
					"create_license",
					uuidToBytes(orgId),
					projectId,
					startDate,
					endDate,
					numLicense,
					licenseCode,
					packageVersion,
					kitVersion,
					curriculumId,
					isConsumable
				);
			}

			if (result) {
				return res
					.status(200)
					.send(
						licenseId
							? "UPDATE_LICENSE_SUCCESS"
							: "CREATE_LICENSE_SUCCESS"
					);
			} else {
				return sendError(
					licenseId ? "UPDATE_LICENSE_ERROR" : "CREATE_LICENSE_ERROR"
				);
			}
		} catch (error) {
			log(logEnum.error, "Error in setting license" + error);
			return sendError(
				licenseId ? "UPDATE_LICENSE_ERROR" : "CREATE_LICENSE_ERROR"
			);
		}
	});

	getLicenseTemplateHeaders = () => {
		const mandatoryColumns = [
			"Organization_Name",
			"Project_Type",
			"Start_Date",
			"End_Date",
			"Num_Of_License",
		];

		const optionalColumns = [
			"License_Id",
			"Package_Version",
			"Kit_Version",
			"Curriculum_Version",
		];

		return { mandatoryColumns, optionalColumns };
	};

	// download bulk license template file
	router.get("/download-license-template", async (req, res) => {
		const currentUserId = req.user.id;

		try {
			if (!checkPermissionsExist(req, functions.view_licenses)) {
				return sendPermissionErrorResponse(res);
			}

			// get license list
			const [licenseList] = await sqldb.exec("get_license_data");

			// get organization list
			const [organizationList] = await sqldb.exec(
				"list_organizations",
				uuidToBytes(currentUserId)
			);

			// get project type list
			const [projectTypes] = await sqldb.exec("list_projects");

			// get curriculum list
			const [curriculumList] = await sqldb.exec("list_curriculum");

			// set data to be written in file
			const { mandatoryColumns, optionalColumns } =
				await getLicenseTemplateHeaders();
			const licenseHeaderList = [...mandatoryColumns, ...optionalColumns];

			const orgNames = organizationList.map((ele) => [ele.org_name]);

			const projectNames = projectTypes.map((ele) => [ele.project_name]);

			const curriculumNames = curriculumList.map((ele) => [
				ele.project_name,
				ele.curriculum_version,
			]);

			// Create a new workbook
			const workbook = xlsx.utils.book_new();

			// If license data exist, add it to sheet.
			// If no license data found, write headers to sheet
			const licenseSheet = licenseList.length
				? xlsx.utils.json_to_sheet(licenseList)
				: xlsx.utils.aoa_to_sheet([licenseHeaderList]);

			const orgSheet = xlsx.utils.aoa_to_sheet(orgNames);
			const projectSheet = xlsx.utils.aoa_to_sheet(projectNames);
			const curriculumSheet = xlsx.utils.aoa_to_sheet(curriculumNames);

			// Set the column widths for sheets
			licenseSheet["!cols"] = [30, 20, 20, 20, 20, 20, 20, 20, 20].map(
				(width) => ({ width })
			);
			orgSheet["!cols"] = [{ width: 50 }];
			projectSheet["!cols"] = [{ width: 30 }];
			curriculumSheet["!cols"] = [{ width: 30 }, { width: 30 }];

			// add sheets in file
			workbook.SheetNames.push("Licenses");
			workbook.SheetNames.push("Organizations");
			workbook.SheetNames.push("Projects");
			workbook.SheetNames.push("Curriculums");

			// enter data in excel sheets
			workbook.Sheets["Licenses"] = licenseSheet;
			workbook.Sheets["Organizations"] = orgSheet;
			workbook.Sheets["Projects"] = projectSheet;
			workbook.Sheets["Curriculums"] = curriculumSheet;

			// set data as excel buffer
			const buffer = xlsx.write(workbook, {
				type: "buffer",
				bookType: "xlsx",
			});

			res.setHeader(
				"Content-Type",
				"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
			);

			// Send the buffer as a file
			return res.status(200).send(Buffer.from(buffer));
		} catch (error) {
			log(logEnum.error, `Error getting license template ${error}`);
			return res.status(403).send({
				message: `Error getting license template`,
			});
		}
	});

	// REMOVING LICENSE BULK IMPORT FEATURE
	// bulk import licenses
	// router.post('/import-licenses', upload.single("xlsx"), async (req, res) => {
	// 	const currentUserId = req.user.id;

	// 	try {
	// 		if (!checkPermissionsExist(req, functions.create_licenses)) {
	// 			return sendPermissionErrorResponse(res);
	// 		}

	// 		// Read the uploaded Excel file
	// 		const workbook = xlsx.read(req.file.buffer);

	// 		// Get the first worksheet
	// 		const worksheet = workbook.Sheets[workbook.SheetNames[0]];

	// 		// Convert worksheet data to JSON
	// 		const excelData = xlsx.utils.sheet_to_json(worksheet);

	// 		const { mandatoryColumns, optionalColumns } = await getLicenseTemplateHeaders();
	// 		const headerList = [...mandatoryColumns, ...optionalColumns];

	// 		// Check if every record has same keys & data present as defined above
	// 		const allObjectsHaveSameKeys = excelData.every(obj =>
	// 			mandatoryColumns.every(col => Object.keys(obj).includes(col))
	// 			&& Object.keys(obj).every(key => headerList.includes(key))
	// 		);

	// 		// throw error if data is missing in excel
	// 		if (!allObjectsHaveSameKeys) {
	// 			throw Error(JSON.stringify({ code: "INVALID_FORMAT" }));
	// 		}

	// 		// return if no data found
	// 		if (excelData.length == 0) {
	// 			throw Error(JSON.stringify({ code: "NO_DATA" }));
	// 		}

	// 		// get organization list
	// 		const [organizationList] = await sqldb.exec("list_organizations", uuidToBytes(currentUserId));

	// 		// get project type list
	// 		const [projectTypes] = await sqldb.exec("list_projects");

	// 		// get curriculum list
	// 		const [curriculumList] = await sqldb.exec("list_curriculum");

	// 		// validate excel data
	// 		await Promise.all(excelData.map(async (element, index) => {
	// 			element.isError = await validateBulkLicenseData(element, organizationList, projectTypes, curriculumList);

	// 			if (element.isError) {
	// 				throw Error(JSON.stringify({ record: index + 1, code: element.isError }));
	// 			}
	// 		}));

	// 		// truncate LICENSE table
	// 		const istruncated = await sqldb.exec("truncate_licenses");

	// 		if (!istruncated) {
	// 			throw Error(JSON.stringify({ code: "ERROR_IMPORTING_LICENSES" }));
	// 		} else {
	// 			// Enter license in database
	// 			excelData.forEach(async (record, index) => {
	// 				// get organization for selected record
	// 				const org = await organizationList.find(org => org.org_name.toLowerCase() === record.Organization_Name.toLowerCase());

	// 				// get project details for selected record
	// 				const project = await projectTypes.find(proj => proj.project_name.toLowerCase() === record.Project_Type.toLowerCase());

	// 				// get curriculum details for selected record
	// 				const curriculum = await record.Curriculum_Version ? curriculumList.find(curr => curr.curriculum_version.toLowerCase() === record.Curriculum_Version.toLowerCase()) : null;

	// 				await sqldb.exec(
	// 					'create_license',
	// 					uuidToBytes(org.org_id),
	// 					project.project_id,
	// 					moment(record.Start_Date).format('YYYY-MM-DD'),
	// 					moment(record.End_Date).format('YYYY-MM-DD'),
	// 					record.Num_Of_License,
	// 					record.License_Id,
	// 					record.Package_Version,
	// 					record.Kit_Version,
	// 					curriculum ? curriculum.curriculum_id : null
	// 				);

	// 				if (excelData.length - 1 === index) {
	// 					// Return the data in the response at last iteration
	// 					return res.status(200).json({
	// 						msg: "Data entered successfully"
	// 					});
	// 				}
	// 			});
	// 		}
	// 	} catch (err) {
	// 		log(log.error, `Error importing template - ${err.message}`)
	// 		return res.status(403).send({
	// 			msg: err.message
	// 		});
	// 	}
	// });

	// download license report
	router.get("/download-license-report", async (req, res) => {
		try {
			if (!checkPermissionsExist(req, functions.view_licenses)) {
				return sendPermissionErrorResponse(res);
			}

			// get license data
			const [licenseData] = await sqldb.exec("license_report");
			const [licenseSum] = await sqldb.exec("get_license_sum");

			await licenseData.forEach(async (ele) => {
				// get total sum for a license type
				const license = await licenseSum.find(
					(lic) =>
						lic.org_name === ele["ORGANIZATION"] &&
						lic.project_name === ele["PROJECT TYPE"]
				);

				// add 2 new columns in report
				if (license) {
					ele["UNUSED LICENSES"] =
						license.sum_license > ele["ACTIVE LICENSES"]
							? license.sum_license - ele["ACTIVE LICENSES"]
							: 0;
					ele["UNLICENSED"] =
						license.sum_license < ele["ACTIVE LICENSES"]
							? ele["ACTIVE LICENSES"] - license.sum_license
							: 0;
				} else {
					ele["UNUSED LICENSES"] = 0;
					ele["UNLICENSED"] = ele["ACTIVE LICENSES"];
				}
			});

			// write data into file
			const worksheet = xlsx.utils.json_to_sheet(licenseData);

			// Set the column widths
			const columnWidths = [30, 20, 20, 20, 20, 20, 20, 20];
			worksheet["!cols"] = columnWidths.map((width) => ({ width }));

			const workbook = xlsx.utils.book_new();
			xlsx.utils.book_append_sheet(workbook, worksheet);

			// set data as excel buffer
			const buffer = xlsx.write(workbook, {
				type: "buffer",
				bookType: "xlsx",
			});

			res.setHeader(
				"Content-Type",
				"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
			);

			// Send the buffer as a file
			return res.status(200).send(Buffer.from(buffer));
		} catch (error) {
			log(logEnum.error, `Error getting license report ${error}`);
			return res.status(403).send({
				message: `Error getting license report`,
			});
		}
	});

	// get users list
	router.get("/users/:orgId?", async (req, res) => {
		const { orgId } = req.params;

		try {
			const isAllowed = await validateDataAccess(req, orgId);
			if (
				!checkPermissionsExist(req, functions.view_accounts) ||
				!isAllowed
			) {
				return sendPermissionErrorResponse(res);
			}

			const [rows] = await sqldb.exec(
				"list_users_by_org",
				uuidToBytes(orgId)
			);
			if (rows.length) {
				return res.status(200).send({
					data: rows,
					msg: "Users found successfully",
				});
			} else {
				return res.status(200).send({
					data: [],
					msg: "No users found",
				});
			}
		} catch (error) {
			log(logEnum.error, `Error getting register users list: ${error}`);
			return res.status(403).send({
				data: [],
				msg: `Error getting register users list for organization ID ${orgId}`,
			});
		}
	});

	// get users account details
	router.get("/user-details/:orgId/:userId", async (req, res) => {
		const { orgId, userId } = req.params;
		const currentUserOrgId = req.user.orgId;

		try {
			const isAllowed = await validateDataAccess(req, orgId);
			if (
				!checkPermissionsExist(req, functions.view_account_info) ||
				!isAllowed
			) {
				return sendPermissionErrorResponse(res);
			}

			const user = new User(sqldb, userId, currentUserOrgId);
			const workspace = user.getWorkspace();

			const sketchCount = await workspace.countSketchesByUserId();
			const [summary] = await sqldb.exec(
				"get_account_details",
				uuidToBytes(userId)
			);

			return res.status(200).send({
				data: { ...summary[0], sketchCount },
				msg: "Account details found successfully",
			});
		} catch (error) {
			log(
				logEnum.error,
				`Error fetching details for user ID ${userId}: ${error}`
			);
			return res.status(403).send({
				data: {},
				msg: `Error fetching details for user ID ${userId}`,
			});
		}
	});

	// block/unblock user
	router.put("/block-user/:orgId/:userId", async (req, res) => {
		const { orgId, userId } = req.params;
		const isBlocked = req.body.isBlocked;
		const currentUserId = req.user.id;

		try {
			const isAllowed = await validateDataAccess(req, orgId);
			if (
				!checkPermissionsExist(req, functions.view_account_info) ||
				!isAllowed
			) {
				return sendPermissionErrorResponse(res);
			}

			await sqldb.exec(
				"update_user_blocked_status",
				uuidToBytes(orgId),
				uuidToBytes(userId),
				isBlocked,
				uuidToBytes(currentUserId)
			);
			return res
				.status(200)
				.send("User blocked status updated successfully");
		} catch (error) {
			log(
				logEnum.error,
				`Error updating blocked status for user ID ${orgId}: ${error}`
			);
			return res
				.status(403)
				.send(
					`Error updating blocked status for user ID ${orgId}: ${error}`
				);
		}
	});

	// archive user's workspace
	router.get("/user/workspace/archive/:orgId/:userId", async (req, res) => {
		const { orgId, userId } = req.params;
		const currentUserOrgId = req.user.orgId;

		try {
			const isAllowed = await validateDataAccess(req, orgId);
			if (
				!checkPermissionsExist(req, functions.view_account_info) ||
				!isAllowed
			) {
				return sendPermissionErrorResponse(res);
			}

			const user = new User(sqldb, userId, currentUserOrgId);
			const workspace = user.getWorkspace();

			workspace.getArchiveBuffer((buffer) => {
				if (!buffer) {
					log(
						logEnum.error,
						`Error creating archive for user ID ${userId}`
					);
					return res.status(403).send("failed to create archive");
				} else {
					const downloadName = "backup-" + userId + ".zip";
					res.set({
						"Content-Disposition": `attachment; filename=${downloadName}`,
						"Content-Type": "application/zip",
					});
					return res.status(200).send(buffer);
				}
			});
		} catch (error) {
			log(
				logEnum.error,
				`Error creating archive for user ID ${userId} : ${error}`
			);
			return res.status(403).send({
				data: [],
				msg: `Error creating archive for user ID ${userId}`,
			});
		}
	});

	// update password
	router.put("/setpass/:orgId/:userId", async (req, res) => {
		const { orgId, userId } = req.params;
		const rawPassword = req.body["password"];

		try {
			const isAllowed = await validateDataAccess(req, orgId);
			if (
				!checkPermissionsExist(req, functions.view_account_info) ||
				!isAllowed
			) {
				return sendPermissionErrorResponse(res);
			}

			Password.hash(rawPassword, async (err, passwordHash) => {
				if (err) {
					log(logEnum.error, `Error updating password: ${err}`);
					return res.status(403).send("Error hashing password");
				} else {
					let result = await sqldb.exec(
						"set_password_by_user_id",
						uuidToBytes(userId),
						passwordHash
					);
					if (result) {
						return res
							.status(200)
							.send("Password updated successfully");
					} else {
						return res
							.status(403)
							.send(
								`Error hashing password with user ID: ${userId}`
							);
					}
				}
			});
		} catch (error) {
			log(logEnum.error, `Error updating password: ${error}`);
			return res
				.status(403)
				.send(`Error updating password with user ID: ${userId}`);
		}
	});

	// get users account roles
	router.get("/get-allowed-roles", async (req, res) => {
		const currentUserId = req.user.id;

		try {
			if (!checkPermissionsExist(req, functions.view_accounts)) {
				return sendPermissionErrorResponse(res);
			}

			const [allowedRoles] = await sqldb.exec(
				"get_allowed_roles",
				uuidToBytes(currentUserId)
			);

			return res.status(200).send({
				data: allowedRoles,
				msg: "Allowed Roles found successfully",
			});
		} catch (error) {
			log(
				logEnum.error,
				`Error fetching allowed roles for user ID ${currentUserId}: ${error}`
			);
			return res.status(403).send({
				data: {},
				msg: `Error fetching allowed roles for user ID ${currentUserId}`,
			});
		}
	});

	// get users account roles
	router.get("/get-account-types/:orgId/:userId", async (req, res) => {
		const { orgId, userId } = req.params;
		const currentUserId = req.user.id;

		try {
			const isAllowed = await validateDataAccess(req, orgId);
			if (
				!checkPermissionsExist(req, functions.view_accounts) ||
				!isAllowed
			) {
				return sendPermissionErrorResponse(res);
			}

			const [accountTypes] = await sqldb.exec(
				"get_account_types",
				uuidToBytes(currentUserId),
				uuidToBytes(userId)
			);

			return res.status(200).send({
				data: accountTypes,
				msg: "Account types found successfully",
			});
		} catch (error) {
			log(
				logEnum.error,
				`Error fetching account types for user ID ${userId}: ${error}`
			);
			return res.status(403).send({
				data: {},
				msg: `Error fetching account types for user ID ${userId}`,
			});
		}
	});

	// This will update roles for the selected user
	router.post("/update-role/:orgId/:userId", async (req, res) => {
		const { orgId, userId } = req.params;
		const roles = req.body || [];
		const currentUserId = req.user.id;

		const isAllowed = await validateDataAccess(req, orgId);
		if (
			!checkPermissionsExist(req, functions.edit_account_roles) ||
			!isAllowed
		) {
			return sendPermissionErrorResponse(res);
		}
		// Common function to send error response
		function sendError(err) {
			return res.status(403).send(err);
		}

		if (roles.length == 0) {
			sendError("NO_ROLES_FOUND");
		}

		// If all the above checks passed, we remove current roles of the selected user
		sqldb
			.exec(
				"remove_allowed_account_types",
				uuidToBytes(currentUserId),
				uuidToBytes(userId)
			)
			.then(() => {
				// We add all the selected roles in the ACCOUNT_TYPE table one by one
				log(
					logEnum.info,
					"remove_allowed_account_types: success for user: " + userId
				);

				if (roles.length == 0) {
					return res.status(200).send("success");
				}

				roles.forEach((role, i) => {
					sqldb
						.exec(
							"add_user_role",
							uuidToBytes(userId),
							uuidToBytes(currentUserId),
							role
						)
						.then(() => {
							log(
								logEnum.info,
								"admin_api add_user_role " +
								i +
								" added: " +
								role,
								req
							);
							// Send response if its final iteration
							if (i == roles.length - 1) {
								return res.status(200).send("success");
							}
						})
						.catch((err) => {
							log(
								logEnum.error,
								"admin_api add_user_role " + err,
								req
							);
							return sendError(err);
						});
				});
			})
			.catch((err) => {
				log(
					logEnum.error,
					"admin_api remove_account_types " + err,
					req
				);
				return sendError(err);
			});
	});

	router.post("/register-user-by-admin", async (req, res) => {
		const {
			orgId,
			accountType,
			accountName,
			password,
			confirmPassword,
			userEmail,
			firstName,
			lastName,
			phoneNumber,
		} = req.body;
		const currentUserId = req.user.id;

		if (!checkPermissionsExist(req, functions.add_account)) {
			return sendPermissionErrorResponse(res);
		}

		try {
			const sendErrorResponse = (errorCode) => {
				return res.status(422).send(errorCode.toString());
			};

			// check if accountName is valid form
			if (!validator.username(accountName)) {
				return sendErrorResponse("INVALID_NAME");
			}

			// check if accountType is provided
			if (!accountType) {
				return sendErrorResponse("INVALID_ACCOUNT_TYPE");
			}

			// check that password is long enough
			if (!validator.passwordLength(password)) {
				return sendErrorResponse("PASSWORD_SHORT");
			}

			// check that password meets basic standards
			if (!validator.passwordCommon(password)) {
				return sendErrorResponse("PASSWORD_COMMON");
			}

			// check that the two passwords provided match
			if (!validator.passwordMatch(password, confirmPassword)) {
				return sendErrorResponse("PASSWORD_NOT_MATCH");
			}

			// check for email
			if (userEmail) {
				if (!validator.email(userEmail)) {
					return sendErrorResponse("INVALID_EMAIL");
				}
				if (!firstName || !lastName) {
					return sendErrorResponse("FIRST_LAST_NAME_MISSING");
				}
			}

			// check that the account name is unused
			const [login] = await sqldb.exec(
				"find_login_by_account_name",
				accountName,
				uuidToBytes(orgId)
			);
			// return if account is already available
			if (login.length > 0) {
				return sendErrorResponse("ACCOUNT_ALREADY_EXIST");
			}

			// attempt to register user in database
			userstore.registerUser(
				{
					userName: accountName,
					password: password,
					orgId: uuidToBytes(orgId),
					projectId: 1,
					accountType: accountType ? accountType : roleTypes.teacher,
					currentUserId: uuidToBytes(currentUserId),
					userEmail: userEmail,
					firstName: firstName,
					lastName: lastName,
					phoneNumber: phoneNumber,
				},
				(err, user) => {
					if (err) {
						log(logEnum.error, "Registration error: " + err);
						return res.status(403).send("ERROR_REGISTRATION");
					} else {
						return res.status(200).send("ACCOUNT_ADDED_SUCCESS");
					}
				}
			);
		} catch (error) {
			log(logEnum.error, `Error creating user: ${error}`);
			return res.status(403).send("ERROR_REGISTRATION");
		}
	});

	// update account info
	router.put("/update-user-by-admin", async (req, res) => {
		const {
			orgId,
			userId,
			accountName,
			userEmail,
			firstName,
			lastName,
			phoneNumber,
		} = req.body;
		const currentUserId = req.user.id;
		if (!checkPermissionsExist(req, functions.edit_account_info)) {
			return sendPermissionErrorResponse(res);
		}

		const sendErrorResponse = (errorCode) => {
			return res.status(403).send({
				code: errorCode.toString(),
				status: false,
			});
		};

		try {
			// check if account name is valid
			if (!validator.username(accountName)) {
				return sendErrorResponse("INVALID_NAME");
			}

			const [result] = await sqldb.exec(
				"update_user_details",
				uuidToBytes(orgId),
				uuidToBytes(userId),
				accountName,
				uuidToBytes(currentUserId),
				userEmail,
				firstName,
				lastName,
				phoneNumber
			);

			if (result[0].status == 0) {
				return res.status(422).send(result[0]);
			} else {
				return res.status(200).send(result[0]);
			}
		} catch (error) {
			log(
				logEnum.error,
				`Error updating user with ID ${userId}: ${error}`
			);
			return sendErrorResponse("UPDATE_ACCOUNT_ERROR");
		}
	});

	// log into account from admin panel
	router.post("/log-into-account/:orgId/:userId", async (req, res, next) => {
		const userId = req.params.userId;
		const orgId = req.params.orgId;

		try {
			const isAllowed = await validateDataAccess(req, orgId);
			if (
				!checkPermissionsExist(
					req,
					functions.login_as_different_account
				) ||
				!isAllowed
			) {
				return sendPermissionErrorResponse(res);
			}

			// check if org & user are active
			const isError = await checkAccess(sqldb, userId);

			if (isError) {
				log(logEnum.error, "/sign in verification error " + isError);
				return res.status(403).send({
					msg: isError,
				});
			}

			const user = new User(sqldb, userId, orgId);

			// close existing connection
			req.logOut(async function (err) {
				if (err) {
					log(logEnum.error, "Error logging out before impersonation", req);
					return res.status(403).send({ msg: 'ERROR_LOGOUT_ACCOUNT' });
				}

				req.login(user, async function (err) {
					if (err) {
						return res.status(403).send({
							msg: `ERROR_LOGIN_ACCOUNT`,
						});
					}

					// get account permissions
					const accountPermissions = await getAccountPermissions(
						sqldb,
						user.uid
					);

					// generate jwt auth token
					const generateTokenResponse = await generateAuth0Token(
						userId,
						orgId
					);

					if (generateTokenResponse) {
						log(
							logEnum.info,
							"Admin Logged into account successfully",
							req
						);
						// No timestamping will be done here
						return res.status(200).send({
							url: `/dashboard?auth=${generateTokenResponse}&permissions=${encryptObject(
								accountPermissions
							)}&impersonate=true`,
							msg: `SUCCESS_LOGIN_ACCOUNT`,
						});
					} else {
						log(
							logEnum.error,
							"Token generate failed. please try again later",
							req
						);
						return res.status(403).send({
							msg: `ERROR_LOGIN_ACCOUNT`,
						});
					}
				});
			});
		} catch (error) {
			log(
				logEnum.error,
				`Error Logging into account with userId ${userId} - ${error}`
			);
			return res.status(403).send({
				msg: `ERROR_LOGIN_ACCOUNT`,
			});
		}
	});

	// Get class list by organization ID
	router.get("/classes/:orgId", async (req, res) => {
		const orgId = req.params.orgId;

		try {
			const isAllowed = await validateDataAccess(req, orgId);
			if (
				!checkPermissionsExist(req, functions.view_admin_classes) ||
				!isAllowed
			) {
				return sendPermissionErrorResponse(res);
			}

			// check if organization ID is provided
			if (!orgId) {
				return res.status(400).send({
					data: [],
					msg: "Organization ID is required",
				});
			}

			const [rows] = await sqldb.exec(
				"list_class_by_org",
				uuidToBytes(orgId)
			);
			if (rows.length) {
				return res.status(200).send({
					data: rows,
					message: "Classes found successfully",
				});
			} else {
				return res.status(200).send({
					data: [],
					message: "No classes found",
				});
			}
		} catch (error) {
			log(logEnum.error, `Error getting class list: ${error}`);
			return res.status(403).send({
				data: [],
				message: `Error getting class list for organization ID ${orgId}`,
			});
		}
	});

	// Get expired license class list
	router.get("/get-expired-classes", async (req, res) => {
		try {
			if (
				!checkPermissionsExist(req, functions.expire_unlicensed_classes)
			) {
				return sendPermissionErrorResponse(res);
			}

			const [rows] = await sqldb.exec("list_unlicensed_classes");
			if (rows.length) {
				return res.status(200).send({
					data: rows,
					message: "Unlicensed classes found successfully",
				});
			} else {
				return res.status(200).send({
					data: [],
					message: "No classes found",
				});
			}
		} catch (error) {
			log(logEnum.error, `Error getting unlicensed class list: ${error}`);
			return res.status(403).send({
				data: [],
				message: `Error getting unlicensed class list`,
			});
		}
	});

	// Get expired license class list
	router.put("/expire-multiple-classes", async (req, res) => {
		const { classList } = req.body;

		try {
			if (
				!checkPermissionsExist(req, functions.expire_unlicensed_classes)
			) {
				return sendPermissionErrorResponse(res);
			}

			if (classList.length == 0) {
				res.status(422).send("CLASSLIST_EMPTY");
			}

			await sqldb.exec("expire_multiple_classes", classList.toString());
			return res.status(200).send("CLASSES_EXPIRED_SUCCESSFULLY");
		} catch (error) {
			log(logEnum.error, `Error getting unlicensed class list: ${error}`);
			return res.status(403).send("ERROR_EXPIRING_CLASSES");
		}
	});

	// edit class by admin
	router.put("/edit-class/:orgId/:classId", async (req, res) => {
		const { orgId, classId } = req.params;
		const { projectId } = req.body;

		try {
			const isAllowed = await validateDataAccess(req, orgId);
			if (
				!checkPermissionsExist(req, functions.admin_archive_classes) ||
				!isAllowed
			) {
				return sendPermissionErrorResponse(res);
			}

			// check if class ID & organization ID are provided
			if (!orgId || !classId || !projectId) {
				return res
					.status(400)
					.send(
						"Class ID, Organization ID & Project ID are required"
					);
			}

			await sqldb.exec(
				"update_class_project_type",
				uuidToBytes(orgId),
				classId,
				projectId
			);
			return res
				.status(200)
				.send("Class project type updated successfully");
		} catch (error) {
			log(
				logEnum.error,
				`Error updating class project id for class ID ${classId}: ${error}`
			);
			return res.status(403).send("Error updating class project type");
		}
	});

	// Get student list & class info by class ID & organization ID
	router.get("/class-details/:orgId/:classId", async (req, res) => {
		const orgId = req.params.orgId;
		const classId = req.params.classId;

		try {
			const isAllowed = await validateDataAccess(req, orgId);
			if (
				!checkPermissionsExist(req, functions.view_admin_class_info) ||
				!isAllowed
			) {
				return sendPermissionErrorResponse(res);
			}

			// check if class ID & organization ID is provided
			if (!orgId || !classId) {
				return res.status(400).send({
					data: [],
					msg: "Class ID & Organization ID are required",
				});
			}

			const [students] = await sqldb.exec(
				"list_students_by_org_and_class",
				uuidToBytes(orgId),
				classId
			);
			const [license] = await sqldb.exec(
				"get_license_by_class_id",
				classId
			);

			return res.status(200).send({
				data: {
					studentList: students.length ? students : [],
					licenseInfo: license ? license[0] : {},
				},
				message: "Class details found successfully",
			});
		} catch (error) {
			log(logEnum.error, `Error getting class details: ${error}`);
			return res.status(403).send({
				data: [],
				message: `Error getting class details for organization ID ${orgId} & class ID ${classId}`,
			});
		}
	});

	// assign license to a class
	router.put(
		"/assign-license-to-class/:orgId/:classId/:licenseId",
		async (req, res) => {
			const { orgId, classId, licenseId } = req.params;

			try {
				const isAllowed = await validateDataAccess(req, orgId);
				if (
					!checkPermissionsExist(req, functions.update_licenses) ||
					!isAllowed
				) {
					return sendPermissionErrorResponse(res);
				}

				// check if class ID & organization ID are provided
				if (!orgId || !classId || !licenseId) {
					return res
						.status(400)
						.send(
							"Class ID, Organization ID & project ID are required"
						);
				}

				await sqldb.exec(
					"assign_license_to_class",
					uuidToBytes(orgId),
					classId,
					licenseId
				);
				return res
					.status(200)
					.send("License assigned to class successfully");
			} catch (error) {
				log(
					logEnum.error,
					`Error updating license for class ID ${orgId}: ${error}`
				);
				return res
					.status(403)
					.send(
						`Error updating license for class ID ${orgId}: ${error}`
					);
			}
		}
	);

	// get project type list
	router.get("/get-project-types-for-admin", async (req, res) => {
		try {
			const [rows] = await sqldb.exec("list_projects_for_admin");
			if (rows.length) {
				return res.status(200).send({
					data: rows,
					msg: "Project Types found successfully",
				});
			} else {
				return res.status(200).send({
					data: [],
					msg: "No project types found",
				});
			}
		} catch (error) {
			log(logEnum.error, `Error getting project types list: ${error}`);
			return res.status(403).send({
				data: [],
				msg: `Error getting project types list`,
			});
		}
	});

	// get project types with active licenses for an organization
	router.get("/get-licensed-project-types/:orgId", async function (req, res) {
		const { orgId } = req.params;

		try {
			const [projects] = await sqldb.exec(
				"get_licensed_projects",
				uuidToBytes(orgId)
			);

			return res.status(200).send({
				data: projects || [],
				msg: "Projects found successfully",
			});
		} catch (error) {
			log(
				logEnum.error,
				`Error fetching licensed projects for organization ID ${orgId}: ${error}`
			);
			return res.status(403).send({
				data: [],
				msg: `Error fetching licensed projects for organization ID ${orgId}`,
			});
		}
	});

	// get firmware list
	router.get("/get-firmwares", async (req, res) => {
		try {
			if (!checkPermissionsExist(req, functions.manage_project_types)) {
				return sendPermissionErrorResponse(res);
			}

			const [rows] = await sqldb.exec("get_firmware_list");
			if (rows.length) {
				return res.status(200).send({
					data: rows,
					msg: "Firmware List found successfully",
				});
			} else {
				return res.status(200).send({
					data: [],
					msg: "No firmware found",
				});
			}
		} catch (error) {
			log(logEnum.error, `Error getting firmware list: ${error}`);
			return res.status(403).send({
				data: [],
				msg: `Error getting firmware list`,
			});
		}
	});

	// create new project type
	router.post("/create-project-type", async (req, res) => {
		const { projectName, projectToolbox, projectIconName, firmwareId, toolIds } = req.body;

		try {
			if (!checkPermissionsExist(req, functions.manage_project_types)) {
				return sendPermissionErrorResponse(res);
			}

			// validate input data
			if (!projectName || !projectToolbox) {
				log(
					logEnum.error,
					`Error creating project type: Name and toolbox are required`
				);
				return res.status(400).send({
					code: "NAME_AND_TOOLBOX_MISSING",
					status: false,
				});
			} else {
				const [result] = await sqldb.exec(
					"create_project_type",
					projectName,
					projectToolbox,
					projectIconName || "Default",
					firmwareId,
					toolIds ? toolIds.toString() : ""
				);
				if (result[0].status == 0) {
					return res.status(422).send(result[0]);
				} else {
					return res.status(200).send(result[0]);
				}
			}
		} catch (error) {
			log(logEnum.error, `Error creating project type: ${error}`);
			return res.status(403).send({
				code: "ERROR_CREATING_PROJECT",
				status: false,
			});
		}
	});

	// update project type
	router.put("/update-project-type/:projectId", async (req, res) => {
		const projectId = req.params.projectId;
		const { projectName, projectToolbox, projectIconName, firmwareId, toolIds } = req.body;

		try {
			if (!checkPermissionsExist(req, functions.manage_project_types)) {
				return sendPermissionErrorResponse(res);
			}

			// validate input data
			if (!projectName || !projectToolbox) {
				log(
					logEnum.error,
					`Error updating project type: Name and toolbox are required`
				);
				return res.status(403).send({
					code: "NAME_AND_TOOLBOX_MISSING",
					status: false,
				});
			} else {
				const [result] = await sqldb.exec(
					"update_project_type",
					projectId,
					projectName,
					projectToolbox,
					projectIconName || "Default",
					firmwareId,
					toolIds ? toolIds.toString() : ""
				);
				if (result[0].status == 0) {
					return res.status(422).send(result[0]);
				} else {
					return res.status(200).send(result[0]);
				}
			}
		} catch (error) {
			log(
				logEnum.error,
				`Error updating project type with ID ${projectId}: ${error}`
			);
			return res.status(403).send({
				code: "ERROR_UPDATING_PROJECT",
				status: false,
			});
		}
	});

	// delete project type
	router.delete("/delete-project-type/:projectId", async (req, res) => {
		const projectId = req.params.projectId;

		try {
			if (!checkPermissionsExist(req, functions.manage_project_types)) {
				return sendPermissionErrorResponse(res);
			}

			const [result] = await sqldb.exec("delete_project_type", projectId);
			if (result[0].status == 0) {
				return res.status(422).send(result[0]);
			} else {
				return res.status(200).send(result[0]);
			}
		} catch (error) {
			log(
				logEnum.error,
				`Error deleting project type with ID ${projectId}: ${error}`
			);
			return res.status(403).send({
				code: "ERROR_DELETING_PROJECT",
				status: false,
			});
		}
	});

	// get roles list
	router.get("/get-roles-list", async (req, res) => {
		try {
			if (!checkPermissionsExist(req, functions.manage_role_types)) {
				return sendPermissionErrorResponse(res);
			}

			const [rows] = await sqldb.exec("list_roles");
			if (rows.length) {
				return res.status(200).send({
					data: rows,
					msg: "Roles list found successfully",
				});
			} else {
				return res.status(200).send({
					data: [],
					msg: "No role found",
				});
			}
		} catch (error) {
			log(logEnum.error, `Error getting role list: ${error}`);
			return res.status(403).send({
				data: [],
				msg: `Error getting role list`,
			});
		}
	});

	// get roles list
	router.get("/get-role-by-id/:roleId", async (req, res) => {
		const { roleId } = req.params;

		if (!checkPermissionsExist(req, functions.manage_role_types)) {
			return sendPermissionErrorResponse(res);
		}

		try {
			const [roles] = await sqldb.exec("find_role_by_id", roleId);
			if (roles.length) {
				return res.status(200).send({
					data: roles[0],
					msg: "Role found successfully",
				});
			} else {
				return res.status(200).send({
					data: {},
					msg: "No role found",
				});
			}
		} catch (error) {
			log(logEnum.error, `Error getting role: ${error}`);
			return res.status(403).send({
				data: [],
				msg: `Error getting role`,
			});
		}
	});

	// create new role type
	router.post("/create-role-type", async (req, res) => {
		const { roleName, roleDesc, functionList, manageRoles } = req.body;
		const currentUserId = req.user.id;

		try {
			if (!checkPermissionsExist(req, functions.manage_role_types)) {
				return sendPermissionErrorResponse(res);
			}

			// validate input data
			if (!roleName || functionList.length === 0) {
				log(
					logEnum.error,
					`Error creating role type: Name and functions are required`
				);
				return res.status(400).send({
					code: "ERROR_NAME_FUNCTION_NOT_FOUND",
					status: false,
				});
			} else {
				const [result] = await sqldb.exec(
					"create_role_type",
					roleName,
					roleDesc,
					functionList.toString(),
					manageRoles ? manageRoles.toString() : "",
					uuidToBytes(currentUserId)
				);

				if (result[0].status == 0) {
					return res.status(422).send(result[0]);
				} else {
					return res.status(200).send(result[0]);
				}
			}
		} catch (error) {
			log(logEnum.error, `Error creating role type: ${error}`);
			return res.status(403).send({
				msg: `ERROR_CREATING_ROLE_TYPE`,
				status: false,
			});
		}
	});

	// update role type
	router.put("/update-role-type/:roleId", async (req, res) => {
		const { roleName, roleDesc, functionList, manageRoles } = req.body;
		const currentUserId = req.user.id;
		const { roleId } = req.params;

		try {
			if (!checkPermissionsExist(req, functions.manage_role_types)) {
				return sendPermissionErrorResponse(res);
			}

			// validate input data
			if (!roleId || !roleName || functionList.length === 0) {
				log(
					logEnum.error,
					`Error updating role type: Role ID, Name and functions are required`
				);
				return res.status(400).send({
					code: "ERROR_NAME_FUNCTION_NOT_FOUND",
					status: false,
				});
			} else {
				const [result] = await sqldb.exec(
					"update_role_type",
					roleId,
					roleName,
					roleDesc,
					functionList.toString(),
					manageRoles ? manageRoles.toString() : "",
					uuidToBytes(currentUserId)
				);

				if (result[0].status == 0) {
					return res.status(422).send(result[0]);
				} else {
					return res.status(200).send(result[0]);
				}
			}
		} catch (error) {
			log(logEnum.error, `Error updating role type: ${error}`);
			return res.status(403).send({
				msg: `ERROR_UPDATING_ROLE_TYPE`,
				status: false,
			});
		}
	});

	// update role type status
	router.put("/update-role-type-status/:roleId", async (req, res) => {
		const { roleId } = req.params;
		const isArchived = req.body.isArchived;
		const currentUserId = req.user.id;

		try {
			if (!checkPermissionsExist(req, functions.manage_role_types)) {
				return sendPermissionErrorResponse(res);
			}

			await sqldb.exec(
				"update_role_status",
				roleId,
				uuidToBytes(currentUserId),
				isArchived
			);
			return res
				.status(200)
				.send("Role type archived status updated successfully");
		} catch (error) {
			log(
				logEnum.error,
				`Error updating archived status for role ID ${roleId}: ${error}`
			);
			return res
				.status(403)
				.send(
					`Error updating archived status for role ID ${roleId}: ${error}`
				);
		}
	});

	// get function list
	router.get("/get-function-list", async (req, res) => {
		try {
			const [rows] = await sqldb.exec("list_functions");
			if (rows.length) {
				return res.status(200).send({
					data: rows,
					msg: "Function List found successfully",
				});
			} else {
				return res.status(200).send({
					data: [],
					msg: "No function found",
				});
			}
		} catch (error) {
			log(logEnum.error, `Error getting function list: ${error}`);
			return res.status(403).send({
				data: [],
				msg: `Error getting function list`,
			});
		}
	});

	// create new function
	router.put("/create-function", async (req, res) => {
		const { funcId, funcDesc } = req.body;
		const currentUserId = req.user.id;

		try {
			if (!checkPermissionsExist(req, functions.manage_functions)) {
				return sendPermissionErrorResponse(res);
			}

			// validate input data
			if (!funcId) {
				log(logEnum.error, `Error creating function: Name is required`);
				return res.status(400).send({
					code: "ERROR_NO_FUNCTION_FOUND",
					status: false,
				});
			} else {
				const [result] = await sqldb.exec(
					"create_function",
					funcId,
					funcDesc,
					uuidToBytes(currentUserId)
				);
				if (result[0].status == 0) {
					return res.status(422).send(result[0]);
				} else {
					return res.status(200).send(result[0]);
				}
			}
		} catch (error) {
			log(logEnum.error, `Error creating func type: ${error}`);
			return res.status(403).send({
				msg: `ERROR_CREATING_FUNCTION_TYPE`,
			});
		}
	});

	// update function
	router.put("/update-function/:funcId", async (req, res) => {
		const { funcDesc } = req.body;
		const currentUserId = req.user.id;
		const { funcId } = req.params;

		try {
			if (!checkPermissionsExist(req, functions.manage_functions)) {
				return sendPermissionErrorResponse(res);
			}

			// validate input data
			if (!funcId || !funcDesc) {
				log(
					logEnum.error,
					`Error updating function: Function ID and Desc are required`
				);
				return res.status(400).send({
					code: "ERROR_NAME_FUNCTION_NOT_FOUND",
					status: false,
				});
			} else {
				const [result] = await sqldb.exec(
					"update_function",
					funcId,
					funcDesc,
					uuidToBytes(currentUserId)
				);
				if (result[0].status == 0) {
					return res.status(422).send(result[0]);
				} else {
					return res.status(200).send(result[0]);
				}
			}
		} catch (error) {
			log(logEnum.error, `Error updating function: ${error}`);
			return res.status(403).send({
				msg: `ERROR_UPDATING_FUNCTION`,
			});
		}
	});

	// get curriculum list
	router.get("/get-all-curriculum", async (req, res) => {
		try {
			const [rows] = await sqldb.exec("list_curriculum");

			if (rows.length) {
				return res.status(200).send({
					data: rows,
					msg: "Curriculum List found successfully",
				});
			} else {
				return res.status(200).send({
					data: [],
					msg: "No curriculum found",
				});
			}
		} catch (error) {
			log(logEnum.error, `Error getting curriculum list: ${error}`);
			return res.status(403).send({
				data: [],
				msg: `Error getting curriculum list`,
			});
		}
	});

	// create new curriculum
	router.post("/create-curriculum", async (req, res) => {
		const { projectId, curriculumVersion, curriculumDesc, folderPath } =
			req.body;
		const currentUserId = req.user.id;

		try {
			if (!checkPermissionsExist(req, functions.manage_curriculum)) {
				return sendPermissionErrorResponse(res);
			}

			// validate input data
			if (!projectId || !curriculumVersion) {
				log(
					logEnum.error,
					`Error creating curriculum: Project Type and curriculum version are required`
				);
				return res.status(400).send({
					code: "PROJECT_AND_VERSION_MISSING",
					status: false,
				});
			} else {
				const [result] = await sqldb.exec(
					"create_curriculum",
					projectId,
					curriculumVersion,
					curriculumDesc,
					folderPath,
					uuidToBytes(currentUserId)
				);
				if (result[0].status == 0) {
					return res.status(422).send(result[0]);
				} else {
					return res.status(200).send(result[0]);
				}
			}
		} catch (error) {
			log(logEnum.error, `Error creating curriculum: ${error}`);
			return res.status(403).send({
				code: "ERROR_CREATING_CURRICULUM",
				status: false,
			});
		}
	});

	// update curriculum
	router.put("/update-curriculum/:curriculumId", async (req, res) => {
		const { curriculumId } = req.params;
		const currentUserId = req.user.id;
		const { projectId, curriculumVersion, curriculumDesc, folderPath } =
			req.body;

		try {
			if (!checkPermissionsExist(req, functions.manage_curriculum)) {
				return sendPermissionErrorResponse(res);
			}

			// validate input data
			if (!projectId || !curriculumVersion) {
				log(
					logEnum.error,
					`Error creating curriculum: Project Type and curriculum version are required`
				);
				return res.status(400).send({
					code: "PROJECT_AND_VERSION_MISSING",
					status: false,
				});
			} else {
				const [result] = await sqldb.exec(
					"update_curriculum",
					curriculumId,
					projectId,
					curriculumVersion,
					curriculumDesc,
					folderPath,
					uuidToBytes(currentUserId)
				);
				if (result[0].status == 0) {
					return res.status(422).send(result[0]);
				} else {
					return res.status(200).send(result[0]);
				}
			}
		} catch (error) {
			log(
				logEnum.error,
				`Error updating curriculum with ID ${curriculumId}: ${error}`
			);
			return res.status(403).send({
				code: "ERROR_UPDATING_CURRICULUM",
				status: false,
			});
		}
	});

	// delete curriculum
	router.delete("/delete-curriculum/:curriculumId", async (req, res) => {
		const { curriculumId } = req.params;

		try {
			if (!checkPermissionsExist(req, functions.manage_curriculum)) {
				return sendPermissionErrorResponse(res);
			}

			const [result] = await sqldb.exec(
				"delete_curriculum",
				curriculumId
			);
			if (result[0].status == 0) {
				return res.status(422).send(result[0]);
			} else {
				return res.status(200).send(result[0]);
			}
		} catch (error) {
			log(
				logEnum.error,
				`Error deleting curriculum with ID ${curriculumId}: ${error}`
			);
			return res.status(403).send({
				code: "ERROR_DELETING_CURRICULUM",
				status: false,
			});
		}
	});

	// get all announcements list
	router.get("/get-all-announcements", async (req, res) => {
		try {
			if (!checkPermissionsExist(req, functions.manage_announcements)) {
				return sendPermissionErrorResponse(res);
			}

			const [rows] = await sqldb.exec("list_announcements");

			if (rows.length) {
				return res.status(200).send({
					data: rows,
					msg: "Announcements List found successfully",
				});
			} else {
				return res.status(200).send({
					data: [],
					msg: "No announcement found",
				});
			}
		} catch (error) {
			log(logEnum.error, `Error getting announcements list: ${error}`);
			return res.status(403).send({
				data: [],
				msg: `Error getting announcements list`,
			});
		}
	});

	// create new announcement
	router.post(
		"/create-announcement",
		upload.single("file"),
		async (req, res) => {
			const {
				message,
				displayLocation,
				icon,
				color,
				startDate,
				endDate,
				fileBtnText,
			} = req.body;
			const file = req.file;
			const currentUserId = req.user.id;

			try {
				if (
					!checkPermissionsExist(req, functions.manage_announcements)
				) {
					return sendPermissionErrorResponse(res);
				}

				// validate input data
				if (!message || message.length < 10) {
					return res.status(400).send({
						code: "ANNOUNCEMENT_MESSAGE_ERROR",
						status: false,
					});
				} else if (!color) {
					return res.status(400).send({
						code: "ANNOUNCEMENT_COLOR_ERROR",
						status: false,
					});
				} else if (!displayLocation) {
					return res.status(400).send({
						code: "ANNOUNCEMENT_LOCATION_ERROR",
						status: false,
					});
				} else if (!moment(startDate).isValid()) {
					return res.status(400).send({
						code: "ANNOUNCEMENT_STARTDATE_ERROR",
						status: false,
					});
				} else if (!moment(endDate).isValid()) {
					return res.status(400).send({
						code: "ANNOUNCEMENT_ENDDATE_ERROR",
						status: false,
					});
				} else {
					let fileObject = null;
					if (file) {
						fileObject = {
							fieldname: file.fieldname,
							originalname: file.originalname,
							encoding: file.encoding,
							mimetype: file.mimetype,
							buffer: file.buffer.toString("base64"), // Convert buffer to base64 string
							size: file.size,
						};
					}

					const fileData = file ? JSON.stringify(fileObject) : null;

					const [result] = await sqldb.exec(
						"create_announcement",
						message,
						fileData,
						fileBtnText || "See More",
						displayLocation,
						icon || null,
						color,
						startDate,
						endDate,
						uuidToBytes(currentUserId)
					);
					if (result[0].status == 0) {
						return res.status(422).send(result[0]);
					} else {
						return res.status(200).send(result[0]);
					}
				}
			} catch (error) {
				log(logEnum.error, `Error creating announcement: ${error}`);
				return res.status(403).send({
					code: "ERROR_CREATING_ANNOUNCEMENT",
					status: false,
				});
			}
		}
	);

	// update announcement
	router.put(
		"/update-announcement/:announcementId",
		upload.none(),
		async (req, res) => {
			const { announcementId } = req.params;
			const currentUserId = req.user.id;
			const {
				message,
				displayLocation,
				icon,
				color,
				startDate,
				endDate,
				fileBtnText,
			} = req.body;

			try {
				if (
					!checkPermissionsExist(req, functions.manage_announcements)
				) {
					return sendPermissionErrorResponse(res);
				}

				// validate input data
				if (!message || message.length < 10) {
					log(
						logEnum.error,
						`Error updating announcement: message is required`
					);
					return res.status(400).send({
						code: "ANNOUNCEMENT_MESSAGE_ERROR",
						status: false,
					});
				} else if (!color) {
					return res.status(400).send({
						code: "ANNOUNCEMENT_COLOR_ERROR",
						status: false,
					});
				} else if (!displayLocation) {
					return res.status(400).send({
						code: "ANNOUNCEMENT_LOCATION_ERROR",
						status: false,
					});
				} else if (!moment(startDate).isValid()) {
					return res.status(400).send({
						code: "ANNOUNCEMENT_STARTDATE_ERROR",
						status: false,
					});
				} else if (!moment(endDate).isValid()) {
					return res.status(400).send({
						code: "ANNOUNCEMENT_ENDDATE_ERROR",
						status: false,
					});
				} else {
					const [result] = await sqldb.exec(
						"update_announcement",
						announcementId,
						message,
						fileBtnText || "See More",
						displayLocation,
						icon || null,
						color,
						startDate,
						endDate,
						uuidToBytes(currentUserId)
					);
					if (result[0].status == 0) {
						return res.status(422).send(result[0]);
					} else {
						return res.status(200).send(result[0]);
					}
				}
			} catch (error) {
				log(logEnum.error, `Error updating announcement: ${error}`);
				return res.status(403).send({
					code: "ERROR_UPDATING_ANNOUNCEMENT",
					status: false,
				});
			}
		}
	);

	// delete announcement
	router.delete("/delete-announcement/:announcementId", async (req, res) => {
		const { announcementId } = req.params;

		try {
			if (!checkPermissionsExist(req, functions.manage_announcements)) {
				return sendPermissionErrorResponse(res);
			}

			const [result] = await sqldb.exec(
				"delete_announcement",
				announcementId
			);
			if (result[0].status == 0) {
				return res.status(422).send(result[0]);
			} else {
				return res.status(200).send(result[0]);
			}
		} catch (error) {
			log(
				logEnum.error,
				`Error deleting announcement with ID ${announcementId}: ${error}`
			);
			return res.status(403).send({
				code: "ERROR_DELETING_ANNOUNCEMENT",
				status: false,
			});
		}
	});

	// publish announcement
	router.put("/publish-announcement/:announcementId", async (req, res) => {
		const { announcementId } = req.params;

		try {
			if (!checkPermissionsExist(req, functions.manage_announcements)) {
				return sendPermissionErrorResponse(res);
			}

			const [result] = await sqldb.exec(
				"publish_announcement",
				announcementId
			);
			if (result[0].status == 0) {
				return res.status(422).send(result[0]);
			} else {
				return res.status(200).send(result[0]);
			}
		} catch (error) {
			log(
				logEnum.error,
				`Error publishing announcement with ID ${announcementId}: ${error}`
			);
			return res.status(403).send({
				code: "ERROR_PUBLISHING_ANNOUNCEMENT",
				status: false,
			});
		}
	});

	// get tool list
	router.get("/get-all-tools", async (req, res) => {
		try {
			if (!checkPermissionsExist(req, functions.manage_tools)) {
				return sendPermissionErrorResponse(res);
			}

			const [rows] = await sqldb.exec("list_tools");

			if (rows.length) {
				return res.status(200).send({
					data: rows,
					msg: "Tools List found successfully",
				});
			} else {
				return res.status(200).send({
					data: [],
					msg: "No tools found",
				});
			}
		} catch (error) {
			log(logEnum.error, `Error getting tools list: ${error}`);
			return res.status(403).send({
				data: [],
				msg: `Error getting tools list`,
			});
		}
	});

	// create new tool
	router.post("/create-tool", async (req, res) => {
		const { toolName, toolIcon, toolDesc, toolHttpLink } = req.body;

		try {
			if (!checkPermissionsExist(req, functions.manage_tools)) {
				return sendPermissionErrorResponse(res);
			}

			// validate input data
			if (!toolName) {
				log(
					logEnum.error,
					`Error creating tool: Tool Name is required`
				);
				return res.status(422).send({
					code: "TOOL_NAME_MISSING",
					status: false,
				});
			} else if (!toolIcon) {
				log(
					logEnum.error,
					`Error creating tool: Tool Icon is required`
				);
				return res.status(422).send({
					code: "TOOL_ICON_MISSING",
					status: false,
				});
			} else if (!toolHttpLink) {
				log(
					logEnum.error,
					`Error creating tool: Tool Link is required`
				);
				return res.status(422).send({
					code: "TOOL_LINK_MISSING",
					status: false,
				});
			} else {
				const [result] = await sqldb.exec(
					"create_tool",
					toolName,
					toolIcon,
					toolDesc,
					toolHttpLink
				);
				if (result[0].status == 0) {
					return res.status(422).send(result[0]);
				} else {
					return res.status(200).send(result[0]);
				}
			}
		} catch (error) {
			log(logEnum.error, `Error creating tool: ${error}`);
			return res.status(403).send({
				code: "ERROR_CREATING_TOOL",
				status: false,
			});
		}
	});

	// update tool
	router.put("/update-tool/:toolId", async (req, res) => {
		const { toolId } = req.params;
		const { toolName, toolIcon, toolDesc, toolHttpLink } = req.body;

		try {
			if (!checkPermissionsExist(req, functions.manage_tools)) {
				return sendPermissionErrorResponse(res);
			}

			// validate input data
			if (!toolId || !toolName) {
				log(
					logEnum.error,
					`Error updating tool: Tool Id and Tool Name are required`
				);
				return res.status(422).send({
					code: "TOOL_NAME_MISSING",
					status: false,
				});
			} else if (!toolIcon) {
				log(
					logEnum.error,
					`Error updating tool: Tool Icon is required`
				);
				return res.status(422).send({
					code: "TOOL_ICON_MISSING",
					status: false,
				});
			} else if (!toolHttpLink) {
				log(
					logEnum.error,
					`Error updating tool: Tool Link is required`
				);
				return res.status(422).send({
					code: "TOOL_LINK_MISSING",
					status: false,
				});
			} else {
				const [result] = await sqldb.exec(
					"update_tool",
					toolId,
					toolName,
					toolIcon,
					toolDesc,
					toolHttpLink
				);
				if (result[0].status == 0) {
					return res.status(422).send(result[0]);
				} else {
					return res.status(200).send(result[0]);
				}
			}
		} catch (error) {
			log(
				logEnum.error,
				`Error updating tool with ID ${toolId}: ${error}`
			);
			return res.status(403).send({
				code: "ERROR_UPDATING_TOOL",
				status: false,
			});
		}
	});

	// delete tool
	router.delete("/delete-tool/:toolId", async (req, res) => {
		const { toolId } = req.params;

		try {
			if (!checkPermissionsExist(req, functions.manage_tools)) {
				return sendPermissionErrorResponse(res);
			}

			const [result] = await sqldb.exec("delete_tool", toolId);
			if (result[0].status == 0) {
				return res.status(422).send(result[0]);
			} else {
				return res.status(200).send(result[0]);
			}
		} catch (error) {
			log(
				logEnum.error,
				`Error deleting tool with ID ${toolId}: ${error}`
			);
			return res.status(403).send({
				code: "ERROR_DELETING_TOOL",
				status: false,
			});
		}
	});

	// get report users
	router.get("/get-all-report-users", async (req, res) => {
		try {
			const [rows] = await sqldb.exec("list_report_users");

			if (rows.length) {
				return res.status(200).send({
					data: rows,
					msg: "Report users list found successfully",
				});
			} else {
				return res.status(200).send({
					data: [],
					msg: "No report users found",
				});
			}
		} catch (error) {
			log(logEnum.error, `Error getting report users list: ${error}`);
			return res.status(403).send({
				data: [],
				msg: `Error getting report users list`,
			});
		}
	});

	// create new report user
	router.post("/create-report-user", async (req, res) => {
		const { reportUserName, reportUserEmail } = req.body;
		const isValidEmail = validator.email(reportUserEmail);

		try {
			if (!checkPermissionsExist(req, functions.manage_report_users)) {
				return sendPermissionErrorResponse(res);
			}

			// validate input data
			if (!reportUserName || !reportUserEmail) {
				log(
					logEnum.error,
					`Error creating report user: Name & Email are required`
				);
				return res.status(400).send({
					code: "NAME_AND_EMAIL_MISSING",
					status: false,
				});
			} else if (!isValidEmail) {
				log(logEnum.error, `Error creating report user: Invalid Email`);
				return res.status(400).send({
					code: "INVALID_EMAIL",
					status: false,
				});
			} else {
				const [result] = await sqldb.exec(
					"create_report_user",
					reportUserName,
					reportUserEmail
				);
				if (result[0].status == 0) {
					return res.status(422).send(result[0]);
				} else {
					return res.status(200).send(result[0]);
				}
			}
		} catch (error) {
			log(logEnum.error, `Error creating report user: ${error}`);
			return res.status(403).send({
				code: "ERROR_CREATING_REPORT_USER",
				status: false,
			});
		}
	});

	// update report user
	router.put("/update-report-user/:reportUserId", async (req, res) => {
		const { reportUserId } = req.params;
		const { reportUserName, reportUserEmail } = req.body;
		const isValidEmail = validator.email(reportUserEmail);

		try {
			if (!checkPermissionsExist(req, functions.manage_report_users)) {
				return sendPermissionErrorResponse(res);
			}

			// validate input data
			if (!reportUserName || !reportUserEmail) {
				log(
					logEnum.error,
					`Error updating report user: Name & Email are required`
				);
				return res.status(400).send({
					code: "NAME_AND_EMAIL_MISSING",
					status: false,
				});
			} else if (!isValidEmail) {
				log(logEnum.error, `Error updating report user: Invalid Email`);
				return res.status(400).send({
					code: "INVALID_EMAIL",
					status: false,
				});
			} else {
				const [result] = await sqldb.exec(
					"update_report_user",
					uuidToBytes(reportUserId),
					reportUserName,
					reportUserEmail
				);
				if (result[0].status == 0) {
					return res.status(422).send(result[0]);
				} else {
					return res.status(200).send(result[0]);
				}
			}
		} catch (error) {
			log(
				logEnum.error,
				`Error updating report user with ID ${reportUserId}: ${error}`
			);
			return res.status(403).send({
				code: "ERROR_UPDATING_REPORT_USER",
				status: false,
			});
		}
	});

	// delete report user
	router.delete("/delete-report-user/:reportUserId", async (req, res) => {
		const { reportUserId } = req.params;

		try {
			if (!checkPermissionsExist(req, functions.manage_report_users)) {
				return sendPermissionErrorResponse(res);
			}

			const [result] = await sqldb.exec(
				"delete_report_user",
				uuidToBytes(reportUserId)
			);
			if (result[0].status == 0) {
				return res.status(422).send(result[0]);
			} else {
				return res.status(200).send(result[0]);
			}
		} catch (error) {
			log(
				logEnum.error,
				`Error deleting report user with ID ${reportUserId}: ${error}`
			);
			return res.status(403).send({
				code: "ERROR_DELETING_REPORT_USER",
				status: false,
			});
		}
	});

	// get district list
	router.get("/districts", async (req, res) => {
		try {
			// Check permissions
			if (!checkPermissionsExist(req, functions.manage_districts)) {
				return sendPermissionErrorResponse(res);
			}

			// Execute SQL procedure
			const [rows] = await sqldb.exec("list_districts");

			if (rows.length) {
				return res.status(200).send({
					data: rows,
					msg: "Districts found successfully",
				});
			} else {
				return res.status(200).send({
					data: [],
					msg: "No districts found",
				});
			}
		} catch (error) {
			log(logEnum.error, `Error getting districts list: ${error}`);
			return res.status(403).send({
				data: [],
				msg: `Error getting districts list`,
			});
		}
	});

	// create new district
	router.post("/create-district", async (req, res) => {
		const { districtName, orgIds } = req.body;

		try {
			if (!checkPermissionsExist(req, functions.manage_districts)) {
				return sendPermissionErrorResponse(res);
			}

			// Validate input data
			if (
				!districtName ||
				!Array.isArray(orgIds) ||
				orgIds.length === 0
			) {
				log(
					logEnum.error,
					`Error creating district: Name and associated organization IDs are required`
				);
				return res
					.status(400)
					.send("District name and organization IDs are required");
			} else {
				const orgIdsStr = orgIds.join(",");
				const orgCount = orgIds.length;

				const [result] = await sqldb.exec(
					"create_district",
					districtName,
					orgIdsStr,
					orgCount
				);

				if (result[0].status === 0) {
					return res.status(422).send(result[0]);
				} else {
					return res.status(200).send(result[0]);
				}
			}
		} catch (error) {
			log(logEnum.error, `Error creating district: ${error}`);
			return res.status(403).send({
				msg: `ERROR_CREATING_DISTRICT`,
			});
		}
	});

	//get district by Id
	router.get("/district/:districtId", async (req, res) => {
		const districtId = req.params.districtId;

		try {
			// Validate permissions
			if (!checkPermissionsExist(req, functions.manage_districts)) {
				return sendPermissionErrorResponse(res);
			}

			// Execute stored procedure to fetch district by ID
			const [rows] = await sqldb.exec("get_district_by_id", districtId);

			if (rows.length > 0) {
				return res.status(200).send({
					data: rows[0],
					message: "District fetched successfully",
				});
			} else {
				return res.status(404).send({
					data: null,
					message: "District not found",
				});
			}
		} catch (error) {
			log(
				logEnum.error,
				`Error fetching district with ID ${districtId}: ${error}`
			);
			return res.status(500).send({
				data: null,
				message: "Error fetching district",
			});
		}
	});

	router.put("/update-district/:districtId", async (req, res) => {
		const districtId = req.params.districtId;
		const { districtName, orgIds } = req.body;

		try {
			const isAllowed = await validateDataAccess(req, districtId);
			if (
				!checkPermissionsExist(req, functions.manage_districts) ||
				!isAllowed
			) {
				return sendPermissionErrorResponse(res);
			}

			// Validate input data
			if (
				!districtName ||
				!Array.isArray(orgIds) ||
				orgIds.length === 0
			) {
				log(
					logEnum.error,
					`Error updating district with ID ${districtId}: Name and organization IDs are required`
				);
				return res
					.status(403)
					.send("Name and organization IDs are required");
			} else {
				const orgIdsStr = orgIds.join(",");
				const orgCount = orgIds.length;

				const [result] = await sqldb.exec(
					"update_district",
					districtId,
					districtName,
					orgIdsStr,
					orgCount
				);

				if (result[0].status === 0) {
					return res.status(422).send(result[0]);
				} else {
					return res.status(200).send(result[0]);
				}
			}
		} catch (error) {
			log(
				logEnum.error,
				`Error updating district with ID ${districtId}: ${error}`
			);
			return res.status(403).send({
				code: "ERROR_UPDATING_DISTRICT",
				status: false,
			});
		}
	});

	router.delete("/delete-district/:districtId", async (req, res) => {
		const districtId = req.params.districtId;

		try {
			// Check for necessary permissions
			if (!checkPermissionsExist(req, functions.manage_districts)) {
				return sendPermissionErrorResponse(res);
			}

			// Call the stored procedure
			const [result] = await sqldb.exec("delete_district", districtId);
			if (result[0].status === 0) {
				return res.status(422).send(result[0]);
			} else {
				return res.status(200).send(result[0]);
			}
		} catch (error) {
			log(
				logEnum.error,
				`Error deleting district with ID ${districtId}: ${error}`
			);
			return res.status(500).send({
				code: "ERROR_DELETING_DISTRICT",
				status: false,
			});
		}
	});

	// failed api request
	router.use((req, res, next) => {
		return res.status(404).send("bad request");
	});

	return router;
}

module.exports = configureAdminApi;
