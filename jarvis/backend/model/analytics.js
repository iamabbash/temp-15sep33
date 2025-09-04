const { AWS } = require('util/aws.js');
const { log } = require('../util/logger.js');
const env = require('util/env.js');
const { logEnum } = require('../util/constants.js');

const firehose = new AWS.Firehose();

class Analytics
{
    static addRunEvent(req, user, data) 
    {
        const RUN_EVENT_COLLECTION = "run";

        let collectedData = data;
        let now = new Date();

        // add backend server data
        collectedData.user_id = user.uidString();
        collectedData.session_id = req.session.id;
        collectedData.cur_time = now.getTime();
        collectedData.env = env.ENVIRONMENT_NAME;
        collectedData.event = RUN_EVENT_COLLECTION;

        log(logEnum.info, "analytics "+ RUN_EVENT_COLLECTION+ " " + JSON.stringify(collectedData));

        if (env.ANALYTICS_ENABLED) {
            Analytics.putFirehose(collectedData);
        }
    }

    static putFirehose(data) {
        if (typeof data !== "string") {
            data = JSON.stringify(data);
        }
        
        const params = {
            "DeliveryStreamName": env.ANALYTICS_STREAM,
            "Record": {
                "Data": data
            }
        };

        firehose.putRecord(params, function(err, data) {
            if (err) {
                log(logEnum.error, "firehose err "+ err);
            }
        });
    }
}

module.exports = Analytics;
