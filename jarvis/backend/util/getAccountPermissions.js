const { logEnum } = require('./constants.js');
const { log } = require('./logger.js');
const uuidToBytes = require('./uuidToBytes.js');

const getAccountPermissions = async (sqldb, userId) => {

    try {
        const [result] = await sqldb.exec('get_account_permissions', uuidToBytes(userId));

        // Use reduce to accumulate unique function names
        const allFunctions = result.reduce((accumulator, obj) => {
            if (obj.function_list) {
                obj.function_list.split(',').forEach(func => {
                    if (!accumulator.includes(func)) {
                        accumulator.push(func);
                    }
                });
            }
            return accumulator;
        }, []);

        // return function/ permission list as an array
        return allFunctions;
    } catch (error) {
        log(logEnum.error, `Error in accessing account permissions with ID ${userId}: ${error}`);
        return false;
    }
}

module.exports = getAccountPermissions;