// email.js
const AWS = require('util/aws.js');

const SES = new AWS.SES({apiVersion: "2010-12-01"});

function sendEmail(content, to, from) {
    from = from || "noreply@tinkrcode.com";

    let sendPromise = SES.sendEmail({
        "Destination": {
            "CcAddresses": [],
            "ToAddresses": [to]
        },
        "Message": {
            "Subject": {
                "Charset": "UTF-8",
                "Data": "Test Email Subject"
            },
            "Body": {
                /* "Html": {
                    "Charset": "UTF-8",
                    "Data": ""
                }, */
                "Text": {
                    "Charset": "UTF-8",
                    "Data": content
                }
            }
        },
        "Source": from,

    }).promise();

    return sendPromise;
}

module.exports = sendEmail;