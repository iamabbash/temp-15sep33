const jwt = require('jsonwebtoken');
const { locale } = require('./constants');
const moment = require('moment');
const CryptoJS = require("crypto-js");
const Swal = require('sweetalert2');

// decode jwt token
function decodeToken(authHeader) {
    // Dummy Token for reference

    // authHeader
    // Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjUwOWU0YzFhLWRkYjQtMTFlYy1iZWM3LTAyNDJhYzEyMDAwMiIsImlhdCI6MTY1NDUwMzA1MywiZXhwIjoxNjU1MzY3MDUzfQ.bkue4qnr9VM0smNYA_sN9msqahuhPeAytvdvl7bVhh4.b3a87223e1d3cf2d59f21b9b72b5a750aab579c40ba136ccf1538e2d023bb0486de9241640669899b560093d2193e14e45b1f0c621423279c210aefa7c382521

    // tokenString
    // eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjUwOWU0YzFhLWRkYjQtMTFlYy1iZWM3LTAyNDJhYzEyMDAwMiIsImlhdCI6MTY1NDUwMzA1MywiZXhwIjoxNjU1MzY3MDUzfQ.bkue4qnr9VM0smNYA_sN9msqahuhPeAytvdvl7bVhh4.b3a87223e1d3cf2d59f21b9b72b5a750aab579c40ba136ccf1538e2d023bb0486de9241640669899b560093d2193e14e45b1f0c621423279c210aefa7c382521

    // key
    // b3a87223e1d3cf2d59f21b9b72b5a750aab579c40ba136ccf1538e2d023bb0486de9241640669899b560093d2193e14e45b1f0c621423279c210aefa7c382521

    // token
    // eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjUwOWU0YzFhLWRkYjQtMTFlYy1iZWM3LTAyNDJhYzEyMDAwMiIsImlhdCI6MTY1NDUwMzA1MywiZXhwIjoxNjU1MzY3MDUzfQ.bkue4qnr9VM0smNYA_sN9msqahuhPeAytvdvl7bVhh4

    const tokenString = authHeader && authHeader.split(' ')[1];
    const key = tokenString.split(/\.(?=[^\.]+$)/)[1];
    const token = tokenString.split(/\.(?=[^\.]+$)/)[0];
    return { key, token };
}

// get access token from local storage
function getAccessToken() {
    return localStorage.getItem('access_token') ? localStorage.getItem('access_token') : null;
}

// handle errors and logout user if unauthorized
function errorHandlerSignout(response) {
    if (response.status == 500 || response.status == 401) {
        window.location.href = window.location.origin + "/signout";
        return true;
    } else if (response.status == 403) {
        console.log("Error in api - " + response.url);
        return true;
    } else if (response.status == 412) {
        // handle permission denied error
        Swal.fire({
            title: 'Permission Error',
            text: "Please login again..",
            icon: 'warning',
            showConfirmButton: false,
            timer: 5000
        }).then(() => {
            window.location.href = window.location.origin + "/signout";
        });
        return true;
    } else {
        return false;
    }
}

/* set header token in http request
    content type: json
    Authorization: auth token
    fnvalue: encrypted functionality
*/
function getheader(funcName = null) {
    return new Headers({
        "content-type": "application/json",
        "Authorization": `Bearer ${getAccessToken()}`,
        "fnvalue": encryptObject(funcName)
    });
}

// generate access key
function generateAccessKey(bytes) {
    return require('crypto').randomBytes(bytes).toString('hex');
}

// generate jwt auth token
function generateAuth0Token(userId, orgId, timeInHours = 10 * 24, studentDetails = {}) {
    return new Promise((resolve, reject) => {
        const key = generateAccessKey(64);
        const token = jwt.sign({
            id: userId,
            orgId: orgId,
            isStudent: !!Object.keys(studentDetails).length, // return boolean
            studentCode: studentDetails.studentCode,
            classCode: studentDetails.classCode
        },
            key,
            { expiresIn: timeInHours * 60 * 60 + 's' });
        if (token) {
            return resolve(token + '.' + key);
        } else {
            return reject(null);
        }
    });
}

// translate text
function translate(key) {
    let selectedLang = localStorage.getItem("lang");
    if (["en", "hn"].indexOf(selectedLang) == -1) {
        selectedLang = "en";
        localStorage.setItem("lang", selectedLang);
    }
    return locale[selectedLang][key] ? locale[selectedLang][key] : key;
}

function formatDateForDB(date) {
    return moment(date).format('YYYY-MM-DD');
}

function formatDate(date) {
    return date ? moment(date).format('MM-DD-YYYY') : "N/A";
}

function formatDatetime(date) {
    return date ? moment(date).format('MM-DD-YYYY h:mm:ss a') : "N/A";
}

const encryptObject = (obj) => {
    // get encryption key
    const encryptionKey = generateAccessKey(16);

    // Encrypt the JSON string
    const encrypted = CryptoJS.AES.encrypt(JSON.stringify(obj), encryptionKey);

    // Get the encrypted message as a string
    const encryptedString = encrypted.toString();

    return encryptedString + "." + encryptionKey;
}

const decryptCode = (encodedString) => {
    try {
        // get encrypted string and key from the encodedString
        const encryptedString = encodedString.split('.')[0];
        const encryptionKey = encodedString.split('.')[1];

        // Decrypt the encrypted message
        const decryptedBytes = CryptoJS.AES.decrypt(encryptedString.includes(" ") ? encryptedString.replaceAll(' ', "+") : encryptedString, encryptionKey);

        // Convert the decrypted bytes to a readable string
        const decryptedString = decryptedBytes.toString(CryptoJS.enc.Utf8);

        return JSON.parse(decryptedString);
    } catch (error) {
        // clear local storage in case of error
        localStorage.removeItem("sessionData");
        localStorage.removeItem("access_token");
        localStorage.removeItem("user");
        localStorage.removeItem("roles");
        localStorage.removeItem("openProgramIds");
        localStorage.removeItem("blueToothTab");
        localStorage.removeItem("blueToothIsConnected");
    }
}

module.exports = {
    getAccessToken,
    errorHandlerSignout,
    getheader,
    decodeToken,
    generateAccessKey,
    generateAuth0Token,
    translate,
    formatDateForDB,
    formatDate,
    formatDatetime,
    encryptObject,
    decryptCode
};