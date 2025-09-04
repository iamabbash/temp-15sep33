const nodemailer = require("nodemailer");
const env = require('./env.js');
const { log } = require('./logger.js');
const { logEnum } = require("./constants.js");

class nodeMailerClass {

    // Create a transporter using Outlook SMTP settings
    getMailTransporter = (email, password) => {
        return nodemailer.createTransport({
            host: "smtp-mail.outlook.com", // hostname
            secureConnection: false, // TLS requires secureConnection to be false
            port: 587, // port for secure SMTP
            tls: {
                ciphers: 'SSLv3'
            },
            auth: {
                user: email,
                pass: password
            },
            debug: true, // show debug output
            logger: true // log information in console
        });
    }

    sendReportEmail = (reportUsersList, fileInBuffer) => {
        reportUsersList.forEach(user => {
            // Define the email options
            const mailOptions = {
                from: env.LICENSE_EMAIL_ID,
                to: user.report_user_email,
                subject: 'License Reports',
                text: `Dear ${user.report_user_name},

Please find the license report enclosed with this email for your review.

Best regards,
TinkRworks`,
                attachments: [
                    {
                        filename: 'License_reports.xlsx',
                        content: fileInBuffer,
                    },
                ],
            };

            const transporter = this.getMailTransporter(env.LICENSE_EMAIL_ID, env.LICENSE_EMAIL_PASSWORD);

            // Send the email
            transporter.sendMail(mailOptions, (error, info) => {
                if (error) {
                    return log(logEnum.error, 'Error in sending email:', error);
                }
                log(logEnum.info, `Email sent to user(${user.report_user_email}):` + info.response);
            });
        });
    }


    sendVerificationEmail = (user) => {
        // Define the email options
        const mailOptions = {
            from: env.VALIDATION_EMAIL_ID,
            to: user.user_email,
            subject: 'Verification Code',
            text: `Hey ${user.full_name},

Welcome to TinkRworks! We're excited to have you on board. To complete your account setup, please use the verification code below:

Verification Code: ${user.verification_code}

Please enter this code to activate your account. If you didn't sign up for TinkRworks, you can ignore this email.

Best regards,
TinkRworks`
        };

        const transporter = this.getMailTransporter(env.VALIDATION_EMAIL_ID, env.VALIDATION_EMAIL_PASSWORD);

        // Send the email
        transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
                return log(logEnum.error, 'Error in sending email:', error);
            }
            log(logEnum.info, `Email sent to user(${user.user_email}):` + info.response);
        });
    }
}

module.exports = new nodeMailerClass();