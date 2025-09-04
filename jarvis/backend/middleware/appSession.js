// appsession.js
const { log } = require('../util/logger.js');
const session = require('express-session');
const passport = require('passport');
const mongodb = require('model/mongodb.js');
const MongoStore = require('connect-mongo')(session);
const env = require('util/env.js');

const LocalStrategy = require('passport-local').Strategy;
const { logEnum } = require('../util/constants.js');

function appSession(app, userstore) {
	passport.use(new LocalStrategy(
	{
		passReqToCallback: true,
		usernameField: 'username',
		passwordField: 'password'
	}, function (req, username, password, done) {
		log(logEnum.info, "Passport local strategy");
		return userstore.localLogin(req, username, password, done);
	}));

	passport.serializeUser(function (user, cb) {
		return userstore.serialize(user, cb);
	});

	passport.deserializeUser(function (id, cb) {
		return userstore.deserialize(id, cb);
	});

	// persistent session across server restarts
	app.use(session({
		proxy: true,
		store: new MongoStore({
			clientPromise: mongodb.clientPromise(),
			dbName: 'site-session'
    	}),
		resave: false,
		saveUninitialized: false,
		secret: "J.a.r.v.i.s.",
		cookie: {
			path: '/',
			// 10 days
			maxAge: 10*24*60*60*1000,
			secure: (env.ALLOW_HTTP ? false : true),
			httpOnly: true
		}
	}));

	app.use(passport.initialize());
	app.use(passport.session());
}

module.exports = appSession;
