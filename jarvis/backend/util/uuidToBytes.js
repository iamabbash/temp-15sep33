/**
 * Convert UUID string format of the form:
 * XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX
 * to Buffer of 16 byte values 
 */

function uuidToBytes(uuidStr) 
{
  uuidStr = uuidStr.replace(/-/g, '');
  let bytes = [];
  for (var i = 0; i < uuidStr.length; i+=2)
  {
    let pair = uuidStr.substr(i, 2);
    bytes.push(parseInt(pair, 16));
  }
  return Buffer.from(bytes);
}  

module.exports = uuidToBytes;
