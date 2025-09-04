require('app-module-path').addPath(__dirname);

const express = require('express');
const bodyParser = require('body-parser');
const mustacheExpress = require('mustache-express');
const path = require('path');
const env = require('util/env.js');

function configureApp(databaseCreationFunction, completion) {
    env.load(() => {
        helpConfigureApp(databaseCreationFunction, completion);
    });
}

function helpConfigureApp(databaseCreationFunction, completion) {
    let app = express();

    app.set('trust proxy', 1);
    app.disable('x-powered-by');

    app.engine('html', mustacheExpress());

    app.set('view engine', 'html');
    app.set('views', path.resolve(env.STATIC_ASSET_PATH, 'views'));

    app.use(bodyParser.urlencoded({
        extended: true,
        limit: 150000
    }));
    app.use(bodyParser.json());

    const configureApi = require('view/api.js');
    const database = databaseCreationFunction();
    const configureUserstore = require('model/userstore.js');
    const cache = require('model/cache.js')(database);
    const configureSignIn = require('view/signin.js');
    const configureAdminApi = require('view/admin_api.js');
    const configureEditor = require('view/editor.js');
    const configurePasswordRoutes = require('view/password_set_reset.js');
    const configureClass = require('view/class.js');
    const configureStatic = require('view/static.js');
    const configureRoot = require('view/root.js');
    const userstore = configureUserstore(database);

    const appSession = require('middleware/appSession.js');
    appSession(app, userstore);

    app.use(require('middleware/tracking.js'));
    app.use(require('view/health.js'));
    app.use(configureSignIn(database));
    app.use(configureEditor(database));
    app.use('/class', configureClass(database));
    app.use(configureStatic(database, cache));
    app.use(require('view/version.js'));
    app.use(configureApi(database));
    app.use(configurePasswordRoutes(database, userstore));
    app.use('/admin_api', configureAdminApi(database, userstore));
    app.use(configureRoot(database));

    completion(app);
}

module.exports = configureApp;
