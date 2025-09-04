// static.js
const { log } = require('../util/logger.js');
const path = require('path');
const express = require('express');
const checkAuthentication = require('middleware/checkAuthentication.js');
const env = require('util/env.js');
const { logEnum, functions } = require('../util/constants.js');
const checkAccess = require('../util/checkAccess.js');
const getAccountPermissions = require('../util/getAccountPermissions.js');

function configureStaticRoutes(sqldb, cache) {

	var router = express.Router();

	router.use(
		'/app/spiderman.js',
		express.static(path.resolve(env.STATIC_ASSET_PATH, 'app/spiderman.js'))
	);

	// protected application assets (tinkrcode js)
	router.use(
		'/app/',
		checkAuthentication,
		express.static(path.resolve(env.STATIC_ASSET_PATH, 'app'), { fallthrough: false })
	);

	// public resources
	router.use(
		'/res/',
		express.static(path.resolve(env.STATIC_ASSET_PATH, 'res'))
	);

	// public script assets
	router.use(
		'/js/',
		express.static(path.resolve(env.STATIC_ASSET_PATH, 'js'))
	);

	// public media assets
	router.use(
		'/media/',
		express.static(path.resolve(env.STATIC_ASSET_PATH, 'media'))
	);

	// public example asssets
	router.use(
		'/exercise/',
		express.static(path.resolve(env.STATIC_ASSET_PATH, 'exercise'))
	);

	router.use(
		'/favicon.ico',
		express.static(path.resolve(env.STATIC_ASSET_PATH, 'favicon.ico'))
	);

	// handle impersonating dashboard
	router.use('/:projectLoginId/dashboard', checkAuthentication, (req, res) => {
		let projectLoginId = req.params.projectLoginId;
		let user = req.user;
		let projectTypes = cache.getProjectNames();

		log(logEnum.info, 'impersonating dashboard: ' + projectLoginId);

		// To check if current user can impersonate a student using its loginId
		user.canImpersonate(projectLoginId, response => {
			if (response) {
				res.render('dashboard',
					{
						'IMPERSONATE_LOGIN_ID': '"' + projectLoginId + '"',
						'PROJECT_TYPES': JSON.stringify(projectTypes)
					}
				);
			} else {
				res.redirect('/');
			}
		});
	});

	// handle dashboard
	router.use('/dashboard', checkAuthentication, (req, res) => {
		log(logEnum.info, 'loading dashboard');
		let projectTypes = cache.getProjectNames();
		res.render('dashboard',
			{
				'IMPERSONATE_LOGIN_ID': 'null',
				'PROJECT_TYPES': JSON.stringify(projectTypes)
			}
		);
		return;
	});

	// handle profile
	router.use('/profile', checkAuthentication, (req, res) => {
		log(logEnum.info, 'loading dashboard');
		res.render('profile', { 'IMPERSONATE_LOGIN_ID': 'null' });
		return;
	});

	// handle impersonating profile
	router.use('/:projectLoginId/profile', checkAuthentication, (req, res) => {
		let projectLoginId = req.params.projectLoginId;
		let user = req.user;
		log(logEnum.info, 'impersonating profile: ' + projectLoginId);

		// To check if current user can impersonate a student using its loginId
		user.canImpersonate(projectLoginId, response => {
			if (response) {
				res.render('profile', { 'IMPERSONATE_LOGIN_ID': '"' + projectLoginId + '"' });
			} else {
				res.redirect('/');
			}
		});
	});

	// handle support ticket
	router.use('/getting-started', checkAuthentication, async (req, res) => {
		const user = req.user;

		// check if org & user are active
		const isError = await checkAccess(sqldb, user.uidString());
		if (isError) {
			return res.redirect('/dashboard#error');
		}
		return res.render('getting-started', { 'IMPERSONATE_LOGIN_ID': '"' + '"' } );
	});

	// handle support ticket
	router.use('/online-help', checkAuthentication, async (req, res) => {
		const user = req.user;

		// check if org & user are active
		const isError = await checkAccess(sqldb, user.uidString());
		if (isError) {
			return res.redirect('/dashboard#error');
		}
		return res.render('online-help');
	});

	// handle support ticket for impersonating user
	router.use('/:projectLoginId/online-help', checkAuthentication, async (req, res) => {
		const projectLoginId = req.params.projectLoginId;
		const user = req.user;

		// To check if current user can impersonate a student using its loginId
		user.canImpersonate(projectLoginId, async response => {
			if (response) {
				// check if org & user are active
				const isError = await checkAccess(sqldb, user.uidString());
				if (isError) {
					return res.redirect('/dashboard#error');
				}
				return res.render('online-help', { 'IMPERSONATE_LOGIN_ID': '"' + projectLoginId + '"' });
			} else {
				res.redirect('/');
			}
		});
	});

	router.use('/support-tickets', checkAuthentication, async (req, res) => {
		const user = req.user;

		// check if org & user are active
		const isError = await checkAccess(sqldb, user.uidString());
		if (isError) {
			return res.redirect('/dashboard');
		}

		const permissions = await getAccountPermissions(sqldb, user.uidString());
		if (!permissions.includes(functions.can_create_support_ticket)) {
			return res.redirect('/dashboard');
		}

		return res.render('support-tickets');
	});

	// handle tools screen for student
	router.use('/tools', checkAuthentication, async (req, res) => {
		const user = req.user;

		// check if org & user are active
		const isError = await checkAccess(sqldb, user.uidString());
		if (isError) {
			return res.redirect('/dashboard#error');
		}
		return res.render('tools', {
			'CLASS_INFO': 'null',
			'IMPERSONATE_LOGIN_ID': 'null'
		});
	});

	// chat button __tests__
	router.use('/chat', (req, res) => {
		log(logEnum.info, 'loading chat', req);
		res.sendFile(path.resolve(env.STATIC_ASSET_PATH, 'chat.html'));
		return;
	});

	// Enter Code
	router.use('/code', (req, res) => {
		log(logEnum.info, 'loading enter code', req);
		res.sendFile(path.resolve(env.STATIC_ASSET_PATH, 'code.html'));
		return;
	});

	// get active announcement, if any
	router.get('/get-active-announcement', async (req, res) => {
		try {
			const [rows] = await sqldb.exec("get_announcement");

			if (rows.length) {
				return res.status(200).send({
					data: rows[0],
					msg: "Announcement found successfully"
				});
			} else {
				return res.status(200).send({
					data: {},
					msg: "No announcement found"
				});
			}
		} catch (error) {
			log(logEnum.error, `Error fetching announcement: ${error}`);
			return res.status(403).send({
				data: {},
				msg: `Error fetching announcement`
			});
		}
	});

	return router;

}

module.exports = configureStaticRoutes;
