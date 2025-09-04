
const { logEnum } = require('./constants.js');
const { log } = require('./logger.js');
const uuidToBytes = require('./uuidToBytes.js');

const checkAccess = async (sqldb, userId) => {

    try {
        const [result] = await sqldb.exec('get_accesses', uuidToBytes(userId));

        if (!result[0].user_active) {
            return "DB_ERR_010";
        } else if (result[0].org_archived) {
            return "DB_ERR_006";
        } else if (result[0].org_blocked) {
            return "DB_ERR_007";
        } else if (result[0].user_blocked) {
            return "DB_ERR_008";
        } else {
            return false;
        }
    } catch (error) {
        log(logEnum.error, `Error in accessing user with ID ${userId}: ${error}`);
        return "DB_ERR_009";
    }
}

module.exports = checkAccess;
