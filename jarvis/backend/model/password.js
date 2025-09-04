// password.js
const StringDecoder = require('string_decoder').StringDecoder;
const bcrypt = require('bcrypt');

const SALT_ROUNDS = 9;

class Password 
{
	decode(buffer) {
		if (typeof buffer === "string") {
			return buffer;
		}
		let decoder = new StringDecoder('utf8');
		let text = decoder.write(buffer);
		decoder.end();
		return text;
	}

	compare(plaintext, hash, cb)
	{
		// if hash is given as a buffer, convert it to plaintext
		hash = this.decode(hash);
		bcrypt.compare(plaintext, hash, (err, res) => {
			if (err) {
				return cb(err, null);
			} else {
				return cb(null, res);
			}
		});
	}

	hash(plaintext, cb) 
	{
		bcrypt.hash(plaintext, SALT_ROUNDS, (err, hash) => {
			if (err) {
				return cb(err, null);
			} else {
				return cb(null, hash);
			}
		})
	}
}

module.exports = new Password();
