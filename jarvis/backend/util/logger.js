const { Logger } = require('aws-cloudwatch-log');

const env = require('util/env.js');

const getDurationInMilliseconds = (start) => {
    const NS_PER_SEC = 1e9
    const NS_TO_MS = 1e6
    const diff = process.hrtime(start)

    return (diff[0] * NS_PER_SEC + diff[1]) / NS_TO_MS
}

const MAX_MSG_SIZE = 240000;  // Set a limit for the message size (characters)

trimMessage = (msgs) => {
    // Convert to string if it's not already
    if (typeof msgs !== 'string') {
        msgs = JSON.stringify(msgs);
    }

    // Trim the message if it's too large
    return msgs.length > MAX_MSG_SIZE ? msgs.substring(0, MAX_MSG_SIZE) + '... [truncated]' : msgs;
}


function log(msgType, msgs = "", req = null, res = null) {
    const config = {
        logGroupName: env.LOG_GROUP_NAME,
        logStreamName: env.LOG_STREAM_NAME,
        region: env.REGION,
        accessKeyId: env.ACCESS_KEY_ID,
        secretAccessKey: env.SECRET_ACCESS_KEY,
        uploadFreq: 10,
        local: false
    }

    const logger = new Logger(config);
    var timestamp = (new Date()).toISOString();
    const start = process.hrtime()
    var postJson;

    if (req) {
        // Log only api's and not files (seperated by '.')
        if (req.path && !req.path.includes('.')) {
            postJson = {
                "severity": msgType,
                "userId": req ? ((req.user) ? req.user.uid : '') : '',
                "labels": {
                    "method": req ? ((req.method) ? req.method : '') : '',
                    "fileName": req ? ((req.path) ? req.path : '') : '',
                    "ip": req ? ((req.ip) ? req.ip : '') : '',
                    "hostname": req ? ((req.hostname) ? req.hostname : '') : ''
                },
                "textPayload": trimMessage(msgs),
                "timeStamp": timestamp
            }
            if (res) {
                res.on('finish', () => {
                    const durationInMilliseconds = getDurationInMilliseconds(start);
                    postJson['executionTime'] = durationInMilliseconds;
                    postJson['res'] = {
                        "statusCode": res.statusCode,
                        "statusMessage": res.statusMessage
                    };
                    if (env.LOGGING_MODE == 'Prod') {
                        logger.log(postJson);
                    } else {
                        console.log(JSON.stringify(postJson, null, 2));
                    }
                });
            } else {
                if (env.LOGGING_MODE == 'Prod') {
                    logger.log(postJson);
                } else {
                    console.log(JSON.stringify(postJson, null, 2));
                }
            }
        }
    } else {
        postJson = {
            "severity": msgType,
            "textPayload": trimMessage(msgs),
            "timeStamp": timestamp
        };
        if (env.LOGGING_MODE == 'Prod') {
            logger.log(postJson);
        } else {
            console.log(JSON.stringify(postJson, null, 2));
        }
    }
}

// Push frontEnd logs to cloud-watch in batches
const frontEndLog = async (logs, userId, hostName) => {
    const config = {
        logGroupName: env.LOG_GROUP_NAME,
        logStreamName: env.FRONTEND_LOG_STREAM_NAME,
        region: env.REGION,
        accessKeyId: env.ACCESS_KEY_ID,
        secretAccessKey: env.SECRET_ACCESS_KEY,
        uploadFreq: 10,
        local: false
    };

    const logger = new Logger(config);
    const timestamp = new Date().toISOString();

    const batchLogs = {
        logs: logs,
        timeStamp: timestamp,
        userId: userId,
        hostname: hostName
    };

    try {
        if (hostName != 'localhost') {
            logger.log(batchLogs);
        } else {
            console.log(JSON.stringify(batchLogs, null, 2));
        }
    } catch (error) {
        console.error("Error logging batch to CloudWatch:", error);
    }
}


module.exports = { log, frontEndLog };