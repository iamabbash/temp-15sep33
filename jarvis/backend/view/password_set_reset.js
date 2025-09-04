const { log } = require('../util/logger.js');
const express = require('express');
const Password = require('model/password.js');
const crypto = require('crypto');
const path = require('path');
const uuidToBytes = require('util/uuidToBytes.js');
const bytesToUuid = require('util/bytesToUuid.js');
const env = require('util/env.js');
const { logEnum } = require('../util/constants.js');

function configurePasswordRoutes(sqldb, userstore) {
  const router = express.Router();

  const createToken = (id, email, secret) => {
    const payload = `${id}:${email}`
    const hmac = crypto.createHmac('sha256', secret)
    hmac.update(payload)
    return hmac.digest('hex')
  }

  const verifyToken = (id, email, secret, token) => (createToken(id, email, secret) === token)

  router.post('/create/user', (req, res) => {
    const { email } = req.body;

    const secret = crypto.randomBytes(32);

    sqldb.addUser(email, secret, result => {
      if (!result) {
        res.send("failed")
        res.status("400")
        res.end()
      } else {
        const id_str = bytesToUuid(result['login_id'])
        const token = createToken(id_str, result['login_email'], secret)
        res.send("/password_reset/" + id_str + "/" + token + "#new") // EMAIL USER INSTEAD
        res.end()
      }
    })
  })

  router.get('/password_reset/:id/:token', (req, res) => {
    const { id, token } = req.params;

    sqldb.getPasswordReset(uuidToBytes(id), result => {
      const is_valid_token = verifyToken(id, result['login_email'], result['secret_key'], token)
      if (is_valid_token) {
        res.sendFile(path.resolve(env.STATIC_ASSET_PATH, 'password_reset.html'))
      } else {
        res.status(400);
        res.end();
      }
    })
  })

  router.post('/password_reset/:id/:token', (req, res) => {
    const { id, token } = req.params;

    const { password } = req.body;

    sqldb.getPasswordReset(uuidToBytes(id), result => {
      if (!result) {
        res.send("Invalid URL");
        res.status(400);
        res.end();
        return;
      }
      const is_valid_token = verifyToken(id, result['login_email'], result['secret_key'], token)
      if (is_valid_token) {
        Password.hash(password, (err, passwordHash) => {
          if (err || !passwordHash) {
            log(logEnum.error, "Error hashing password", req);
            return;
          }
          sqldb.changePassword(uuidToBytes(id), result['login_email'], passwordHash, cp_result => {
            if (cp_result === false) {
              res.status(400);
              res.end();
            } else {
              // sign into session
              userstore.localLogin(result['login_email'], password, (err, user) => {
                if (err) {
                  log(logEnum.error, "Sign in error: " + err, req);
                  res.redirect("/");
                  return;
                }

                // sign into session
                req.login(user, (err) => {
                  if (err) {
                    log(logEnum.error, "sign in err " + err, req);
                    res.redirect("/");
                    return;
                  }

                  log(logEnum.info, "Password reset and signed in", req);
                  res.redirect("/dashboard");
                  return;
                })
              });
            }
          })
        })
      } else {
        res.status(400);
        res.end();
      }
    })
  })

  router.get('/request_password_reset', (req, res) => {
    res.sendFile(path.resolve(env.STATIC_ASSET_PATH, 'request_password_reset.html'))
  })

  router.post('/request_password_reset', (req, res) => {
    const { email } = req.body;

    sqldb.findLoginByEmail(email, result => {
      if (!result) {
        // SAY TO CHECK EMAIL
        return res.status(400).send("failed");
      }

      const secret = crypto.randomBytes(32);

      sqldb.initiatePasswordReset(email, secret, resetData => {
        if (!resetData) {
          // FAILED
          return res.status(404).send("failed");
        } else {
          const id_str = bytesToUuid(result[0]['login_id'])
          const token = createToken(id_str, resetData['login_email'], secret)
          res.send("/password_reset/" + id_str + "/" + token) // EMAIL USER INSTEAD
          res.end()
        }
      })
    })
  })

  router.use(
    '/password_reset/:id/res/',
    express.static(path.resolve(env.STATIC_ASSET_PATH, 'res'))
  );

  return router;
}

module.exports = configurePasswordRoutes;