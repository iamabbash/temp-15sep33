// aws.js
const AWS = require('aws-sdk');
const { log } = require('../util/logger.js');
const { logEnum } = require('../util/constants.js');
const env = require('util/env.js');
const mysql = require('mysql2/promise');

AWS.config.update({ region: "us-east-1" });

// Database and Table configuration
const databaseName = env.TIMESERIES_DATABASE;

let S3Client = null;
let timestreamWriteClient = null;


function GetS3Client() {
    if (!S3Client) {
        log(logEnum.info, "Initializing S3 Client");

        let s3Config = { apiVersion: '2006-03-01' };

        if (env.LOGGING_MODE !== "Prod") {
            s3Config = {
                apiVersion: '2006-03-01',
                accessKeyId: env.ACCESS_KEY_ID,
                secretAccessKey: env.SECRET_ACCESS_KEY
            };
        }

        S3Client = new AWS.S3(s3Config);
    }
    return S3Client;
}


// Initialize TimestreamWrite client with apiVersion
function GetTimestreamWriteClient() {
    if (!timestreamWriteClient) {
        log(logEnum.info, "Initializing Timestream Write Client");
        timestreamWriteClient = new AWS.TimestreamWrite({
            apiVersion: '2018-11-01',
            accessKeyId: env.ACCESS_KEY_ID,
            secretAccessKey: env.SECRET_ACCESS_KEY,
        });
    }
    return timestreamWriteClient;
}



async function writeToTimestream(tableName, records) {
    const timestreamWrite = await GetTimestreamWriteClient();
    const params = {
        DatabaseName: databaseName,
        TableName: tableName,
        Records: records,
    };

    try {
        await timestreamWrite.writeRecords(params).promise();
    } catch (error) {
        log(logEnum.error, `Error writing to Timestream: ${error}`);
        // throw error;
    }
}



const edwHandler = async (orgIds) => {
    let edwConnection;
    try {
        if (!orgIds || !orgIds.length) {
            log(logEnum.info, "No organization IDs provided.");
            return [];
        }

        const edwConfig = {
            host: process.env.EDW_SQL_HOST,
            user: process.env.EDW_SQL_USER,
            password: process.env.EDW_SQL_PASSWORD,
            database: process.env.EDW_SQL_DATABASE,
        };

        edwConnection = await mysql.createConnection(edwConfig);
        log(logEnum.info, "Connected to EDW database.");

        const orgIdsString = orgIds.join(",");
        const query = `CALL sp_student_sessions_flat_V1(?)`;
        const [rows] = await edwConnection.query(query, [orgIdsString]);

        if (!rows || !rows.length) {
            log(logEnum.info, "No records found.");
            return [];
        }

        log(logEnum.info, `Fetched ${rows[0].length} rows from EDW database.`);
        return rows[0];
    } catch (error) {
        log(logEnum.error, `Error during EDW operation: ${error.message || error}`);
        throw error;
    } finally {
        if (edwConnection) {
            await edwConnection.end();
            log(logEnum.info, "EDW database connection closed.");
        }
    }
};


module.exports = { GetS3Client, writeToTimestream, edwHandler, AWS };
