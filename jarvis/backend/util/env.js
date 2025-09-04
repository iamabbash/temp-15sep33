// If we're not in a prod environment, load a ENV_FILE
// Assume we're in production if NODE_ENV is not set
if (process.env.NODE_ENV !== undefined && process.env.NODE_ENV !== "prod") {
    const path = require("path");
    require("dotenv").config({ path: process.env.ENV_FILE });
}

const { log } = require('../util/logger.js');
const { logEnum } = require('../util/constants.js');
const parseBool = require('util/parseBool.js');

let env = {};

env.load = function (callback) {
    env.STATIC_ASSET_PATH = process.env.STATIC_ASSET_PATH || "/frontend";
    env.STATIC_ADMIN_PATH = process.env.STATIC_ADMIN_PATH || "admin/public";
    env.APP_HTTP_PORT = process.env.APP_HTTP_PORT || 8002;
    env.APP_HTTPS_PORT = process.env.APP_HTTPS_PORT || null;
    env.COMMIT_VERSION = process.env.COMMIT_VERSION || "unknown";
    env.SQL_HOST = process.env.SQL_HOST || undefined;
    env.SQL_USER = process.env.SQL_USER || undefined;
    env.SQL_DATABASE = process.env.SQL_DATABASE || undefined;
    env.SQL_PASSWORD = process.env.SQL_PASSWORD || undefined;
    env.MONGO_URL = process.env.MONGO_URL || undefined;
    env.IS_MONGO_LOCAL = process.env.IS_MONGO_LOCAL || "TRUE";
    env.ENVIRONMENT_NAME = process.env.ENVIRONMENT_NAME || "unknown";
    env.ANALYTICS_ENABLED = parseBool(process.env.ANALYTICS_ENABLED);
    env.ANALYTICS_STREAM = process.env.ANALYTICS_STREAM;

    env.DEVELOP_FLAG = parseBool(process.env.DEVELOP_FLAG);
    env.ALLOW_HTTP = parseBool(process.env.ALLOW_HTTP);

    env.LOGGING_MODE = process.env.LOGGING_MODE || "unknown";
    env.LOG_GROUP_NAME = process.env.LOG_GROUP_NAME;
    env.LOG_STREAM_NAME = process.env.LOG_STREAM_NAME;
    env.FRONTEND_LOG_STREAM_NAME = process.env.FRONTEND_LOG_STREAM_NAME;
    env.REGION = process.env.REGION;
    env.ACCESS_KEY_ID = process.env.ACCESS_KEY_ID;
    env.SECRET_ACCESS_KEY = process.env.SECRET_ACCESS_KEY;
    env.S3_BUCKET_FIRMWARE = process.env.S3_BUCKET_FIRMWARE;
    env.S3_CURRICULUM_URL = process.env.S3_CURRICULUM_URL;


    env.LICENSE_EMAIL_ID = process.env.LICENSE_EMAIL_ID;
    env.LICENSE_EMAIL_PASSWORD = process.env.LICENSE_EMAIL_PASSWORD;
    env.VALIDATION_EMAIL_ID = process.env.VALIDATION_EMAIL_ID;
    env.VALIDATION_EMAIL_PASSWORD = process.env.VALIDATION_EMAIL_PASSWORD;

    env.ZOHO_DESK_CLIENT_ID = process.env.ZOHO_DESK_CLIENT_ID
    env.ZOHO_DESK_CLIENT_SECRET = process.env.ZOHO_DESK_CLIENT_SECRET
    env.ZOHO_DESK_REFRESH_TOKEN = process.env.ZOHO_DESK_REFRESH_TOKEN

    env.TIMESERIES_DATABASE = process.env.TIMESERIES_DATABASE

    env.GOOGLE_MAP_API = process.env.GOOGLE_MAP_API

    env.EDW_SQL_HOST = process.env.EDW_SQL_HOST || undefined;
    env.EDW_SQL_USER = process.env.EDW_SQL_USER || undefined;
    env.EDW_SQL_DATABASE = process.env.EDW_SQL_DATABASE || undefined;
    env.EDW_SQL_PASSWORD = process.env.EDW_SQL_PASSWORD || undefined;


    if (env.ANALYTICS_ENABLED && !env.ANALYTICS_STREAM) {
        log(logEnum.info, "Environment Error: analytics enabled but no analytics stream provided");
    }
    callback();
}

module.exports = env;
