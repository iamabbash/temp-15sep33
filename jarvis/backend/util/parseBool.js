// parseBool.js

function parseBool(str) 
{
    // convert a string to a boolean value
    if (typeof str === 'string') {
        // case insensitive
        return (str.toLowerCase() === 'true');
    }

    // cast a non-string to a boolean
    return !!str;
}

module.exports = parseBool;
