// root.js
const { log } = require('../util/logger.js');
const path = require('path');
const express = require('express');
const checkAdmin = require('util/checkAdmin.js');
const env = require('util/env.js');
const { logEnum } = require('../util/constants.js');

function configureRoot(sqldb) {

	var router = express.Router();

	router.use('/admin/', (req, res, next) => {
			checkAdmin(sqldb, req, isAdmin => {
				if (isAdmin) {
					return next();
				} else {
					res.redirect('/');
				}
			});
		},
		express.static(env.STATIC_ADMIN_PATH)
	);

	router.use('/admin/*', (req, res, next) => {
		checkAdmin(sqldb, req, isAdmin => {
			if (isAdmin) {
				res.sendFile(path.resolve('admin/public/index.html'));
			} else {
				res.redirect('/');
			}
		});
	},
		express.static(env.STATIC_ADMIN_PATH)
	);

	/*
	router.get('/admin/*bundle.js', (req, res) => {
		checkAdmin(sqldb, req, isAdmin => {
			if (isAdmin) {
				res.sendFile(path.resolve('admin/public/bundle.js'));
			} else {
				res.redirect('/');
			}
		})
	});

	router.get('/admin/*styles.css',(req, res) => {
		checkAdmin(sqldb, req, isAdmin => {
			if (isAdmin) {
				res.sendFile(path.resolve('admin/public/styles.css'));
			} else {
				res.redirect('/');
			}
		})
	});

	router.get('/admin/search*', (req, res) => {
		checkAdmin(sqldb, req, isAdmin => {
			if (isAdmin) {
				res.sendFile(path.resolve('admin/public/index.html'));
			} else {
				res.redirect('/');
			}
		})
	})
	*/

	// handle main page
	router.use('/',
		(req, res) => {
			if (req.isAuthenticated()) {
				log(logEnum.info, 'redirecting to dashboard', req);
				return res.redirect('/dashboard');
			} else {
				return res.sendFile(path.resolve(env.STATIC_ASSET_PATH, 'index.html'));
			}
		});

	return router;
}

module.exports = configureRoot;
