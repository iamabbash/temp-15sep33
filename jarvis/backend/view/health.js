// health.js
const { log } = require('../util/logger.js');
const express = require('express');
const sqldb = require('model/sqldb.js');
const mongodb = require('model/mongodb.js');
const env = require('util/env.js');

var router = express.Router();

router.get("/health", (req, res) => {
    sqldb.healthCheck((sqlSuccess) => {
        mongodb.healthCheck((mongoSuccess) => {
            if (sqlSuccess && mongoSuccess) {
                res.status(200);
                res.send("passed");
                res.end();
                return;
            }
            else {
                res.status(403);
                if (!sqlSuccess) {
                    res.send("sql failed\n");
                }
                if (!mongoSuccess) {
                    res.send("mongo failed\n");
                }
                res.end();
                return;
            }
        })
    })
});

module.exports = router;
