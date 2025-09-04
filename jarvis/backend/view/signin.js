// signin.js
const { log } = require('../util/logger.js');
const express = require('express');
const passport = require('passport');
const checkAccess = require('../util/checkAccess.js');
const bytesToUuid = require('../util/bytesToUuid.js');
const User = require('model/user.js');
const { logEnum, functions } = require('../util/constants.js');
const { generateAuth0Token, encryptObject } = require('../util/helperFuntion');
const getAccountPermissions = require('../util/getAccountPermissions.js');

function configure(sqldb) {

	var router = express.Router();

	function loginDebug(req, res, next) {
		log(logEnum.info, "Post sign in", req);
		next();
	}

	router.post('/code/', async (req, res, next) => {
		if (req.isAuthenticated()) {
			log(logEnum.info, 'Already signed in', req);
			return res.redirect('/dashboard');
		}

		const deviceCode = req.body.devicecode;
		const classCode = req.body.classcode;

		if (!deviceCode || !classCode) {
			return res.redirect('/code#missing_code');
		}

		// check if project exist in class
		sqldb.userForShortCodes(deviceCode, classCode, async userRecord => {
			if (userRecord) {
				log(logEnum.info, "User (from code " + deviceCode + "): " + JSON.stringify(userRecord), req);

				// check if org & user are active
				const isError = await checkAccess(sqldb, bytesToUuid(userRecord.user_id));

				if (isError) {
					log(logEnum.error, "/sign in verification error " + isError);
					return res.redirect(`/code#${isError}`);
				}

				// get account roles
				const accountPermissions = `${functions.view_manage_programs}, ${functions.student_class_info}`;
				log(logEnum.info, `Account roles for userId (${userRecord.user_id}): ${accountPermissions}`);

				// create empty workspace if not exist
				const user = new User(sqldb, userRecord.user_id, userRecord.org_id);
				user.getWorkspace().getWorkspace(async (err, result) => {
					if (result) {
						log(logEnum.info, "Workspace already exists", req);
					} else {
						log(logEnum.info, "Creating workspace for user", req);
						workspace.createEmptyWorkspace(err, result1 => {
							if (err) {
								log(logEnum.error, "workspace creation failure: " + err, req);
								return res.redirect("/");
							}
						});
					}

					// Sign into session
					req.login(user, async (err) => {
						if (err) {
							log(logEnum.error, "User from code login error: " + err, req);
							return res.redirect("/");
						}

						const studentDetails = {
							studentCode: deviceCode,
							classCode: classCode
						}

						const generateTokenResponse = await generateAuth0Token(bytesToUuid(userRecord.user_id), bytesToUuid(userRecord.org_id), userRecord.login_timer, studentDetails);
						if (generateTokenResponse) {
							log(logEnum.info, 'Sign in success', req);
							return res.redirect(`/dashboard?auth=${generateTokenResponse}&permissions=${encryptObject(accountPermissions)}&impersonate=false`);
						} else {
							log(logEnum.error, "Token generation failed. Please try again later (if)", req);
							return res.redirect('/code#invalid');
						}
					});
				});
			} else {
				log(logEnum.error, "Error: Code did not find a user", req);
				return res.redirect('/code#invalid');
			}
		});
	});

	// validate if class is valid, before student login
	router.get('/validate-class-code', async (req, res) => {
		const { classCode } = req.query;

		try {
			if (!classCode) {
				return res.status(422).send('MISSING_CLASS_CODE');
			}

			if (isNaN(classCode)) {
				return res.status(422).send('ERROR_STRING_CLASS_CODE');
			}

			if (classCode.trim().length !== 5) {
				return res.status(422).send('INVALID_CLASS_CODE_LENGTH');
			}

			const [result] = await sqldb.exec('check_class_code', classCode);

			if (result[0].status == 0) {
				return res.status(422).send(result[0].code);
			} else {
				return res.status(200).send(result[0].code);
			}
		} catch (error) {
			return res.status(401).send("CLASS_CODE_SEARCH_ERROR");
		}
	});


	// skip sign-in page when signed in
	router.get('/signin/:preset?',
		(req, res) => {
			if (!req.isAuthenticated()) {
				let preset = req.params.preset;

				if (!preset) {
					res.render("signin", {});
					return;
				} else {
					sqldb.findOrganization(preset, (org) => {
						if (!org || !org.org_name) {
							res.render("signin", {});
							return;
						} else {
							res.render("signin", {
								"readonly_flag": "readonly",
								"org_code": org.org_shortcode || preset,
								"org_name": org.org_name
							})
							return;
						}
					})
				}
			} else {
				log(logEnum.info, 'Already signed in', req)
				res.redirect('/dashboard');
				return;
			}
		});

	// sign in with form data
	router.post('/postsignin/:preset?', loginDebug,
		// passport.authenticate('local', { failureRedirect: '/signin#incorrect'}),
		(req, res, next) => {
			const preset = req.params.preset;

			passport.authenticate('local', async (err, user, info) => {
				if (!user) {
					log(logEnum.error, "Sign in failed", req);
					let path = "/signin";
					if (preset) {
						path = "/signin/" + preset;
					}

					// parse display error
					let hash = "#incorrect";
					if (err === "org" || err === "account" || err === "password") {
						hash = "#" + err;
					}
					return res.redirect(path + hash);
				}

				// check if org & user are active
				let isError = await checkAccess(sqldb, user.uid);

				// get account roles
				const accountPermissions = await getAccountPermissions(sqldb, user.uid);
				log(logEnum.info, `Account roles for userId (${user.uid}): ${accountPermissions}`);

				if (accountPermissions.length === 0) {
					isError = "DB_ERR_009";
				}

				if (isError) {
					log(logEnum.error, "/sign in verification error " + isError);
					return res.redirect(`/signin#${isError}`);
				}

				req.login(user, async function (err) {
					if (err) {
						return next(err);
					}
					const generateTokenResponse = await generateAuth0Token(user.uid, bytesToUuid(user.orgId));
					if (generateTokenResponse) {
						// timestamp user login
						sqldb.timestampLoginByUserId(user.uid, () => {
							log(logEnum.info, 'Sign in success', req);
							return res.redirect(`/dashboard?auth=${generateTokenResponse}&permissions=${encryptObject(accountPermissions)}&impersonate=false`);
						});
					} else {
						log(logEnum.error, "Token generate failed. please try again later", req);
						return res.redirect('/signin/#account');
					}
				});
			})(req, res, next);
		}
	);

	// sign out
	router.get('/signout', (req, res, next) => {
		req.logout(function (err) {
			if (err) {
				log(logEnum.error, "Logout error: " + err, req);
				return next(err);
			}

			req.session.destroy((err) => {
				if (err) {
					log(logEnum.error, "Session destroy error: " + err, req);
				} else {
					log(logEnum.info, "Sign out success", req);
				}

				res.clearCookie('connect.sid', { path: '/', httpOnly: true }).redirect('/');
			});
		});
	});

	return router;
}

module.exports = configure;
