const sqldb = require('model/sqldb.js');

const checkTeacher = (req, callback) => {
    if (req.isAuthenticated()) {
        const uid = req.user.uidBinary();
        sqldb.checkTeacher(uid, ret => {
            if (ret) {
                callback(true);
            } else {
                callback(false);
            }
        })
    } else {
        callback(false);
    }
}

module.exports = checkTeacher;