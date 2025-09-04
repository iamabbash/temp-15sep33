// editor.js
const { log } = require('../util/logger.js');
const path = require('path');
const express = require('express');
const checkAuthentication = require('../middleware/checkAuthentication.js');
const env = require('../util/env.js');
const User = require('../model/user.js');
const { logEnum } = require('../util/constants.js');
const checkAccess = require('../util/checkAccess.js');

function configureEditor(sqldb) {

    var router = express.Router();

    // blockly media resources
    router.use('/editor/media/',
        express.static(path.resolve(env.STATIC_ASSET_PATH, 'media'), { fallthrough: false }));

    router.use('/:projectLoginId/editor/media/:file', checkAuthentication, (req, res) => {
        let red = "/editor/media/" + req.params.file;
        return res.redirect(red);
    });

    // This is used to open editor page using projectLoginId and sketchId
    router.use('/:projectLoginId/editor/:sketchId', checkAuthentication, async (req, res) => {
        let user = req.user;
        let projectLoginId = req.params.projectLoginId;

        // check if org & user are active
        const isError = await checkAccess(sqldb, user.uid);
        if (isError) {
            return res.redirect('/dashboard#error');
        }

        // To check if current user can impersonate a student using its loginId
        user.canImpersonate(projectLoginId, result => {
            if (result) {
                let user = new User(sqldb, projectLoginId);
                let workspace = user.getWorkspace();
                let sketchId = req.params.sketchId;

                log(logEnum.info, "Student ID: " + user.uidString() + " + Student Code: " + user.code, req);

                // return user info
                user.getUserRecord((err, result) => {
                    if (err) {
                        return res.redirect('/dashboard#error');
                    } else {
                        log(logEnum.info, 'projectToolbox: ' + result.project_toolbox, req);

                        // return sketches
                        workspace.getSketch(sketchId, (err, sketch) => {
                            if (err) {
                                return res.redirect('/dashboard#error');
                            } else {
                                let sketchJsonStr = JSON.stringify(sketch);

                                let html = "editor_v1";
                                let language = sketch.language;
                                log(logEnum.info, 'language: ' + language);
                                if (language) {
                                    if (language.includes("V2")) {
                                        html = "editor";
                                    }
                                }

                                return res.render(html, {
                                    "TINKRCODE_PROJECT_ID": sketchId,
                                    "TINKRCODE_PROJECT_JSON": sketchJsonStr,
                                    "TINKRCODE_TOOLBOX": result.project_toolbox,
                                    "TINKRCODE_USER_CODE": result.code,
                                    "IMPERSONATE_LOGIN_ID": '"' + projectLoginId + '"'
                                });
                            }
                        });
                    }
                });
            } else {
                return res.status(401).send();
            }
        });
    });

    // handle editor
    router.use('/editor/:sketchId', checkAuthentication, async (req, res) => {
        let user = req.user;
        let workspace = user.getWorkspace();
        let sketchId = req.params.sketchId;

        // check if org & user are active
        const isError = await checkAccess(sqldb, user.uid);
        if (isError) {
            return res.redirect('/dashboard#error');
        }

        user.getUserRecord(async (err, result) => {
            if (err) {
                return res.redirect('/dashboard#error');
            } else {
                workspace.getSketch(sketchId, async (err, sketch) => {
                    if (err) {
                        log(logEnum.info, "Unable to find sketch" + sketchId);
                        return res.redirect('/dashboard#error');
                    } else {
                        // get project lists
                        const [projectTypesList] = await sqldb.exec("list_projects");

                        // setup toolbox from list, use users toolbox if not found in list
                        let sketchJsonStr = JSON.stringify(sketch);
                        let projectToolbox = result.project_toolbox;
                        if (sketch.project_type) {
                            const project = projectTypesList.find(ele => ele.project_name == sketch.project_type);
                            projectToolbox = project ? project.project_toolbox : result.project_toolbox;
                        }
                        log(logEnum.info, 'projectToolbox: ' + projectToolbox);

                        let html = "editor_v1";
                        let language = sketch.language;
                        log(logEnum.info, 'language: ' + language);

                        if (language) {
                            if (language.includes("V2")) {
                                html = "editor";
                            }
                        }

                        return res.render(html, {
                            "TINKRCODE_PROJECT_ID": sketchId,
                            "TINKRCODE_PROJECT_JSON": sketchJsonStr,
                            "TINKRCODE_TOOLBOX": projectToolbox,
                            "TINKRCODE_USER_CODE": result.code,
                            "IMPERSONATE_LOGIN_ID": 'null'
                        });
                    }
                });
            }
        });
    });

    // handle sandbox - authenticated because of IP
    router.use('/sandbox', checkAuthentication, (req, res) => {
        log(logEnum.info, 'loading sandbox');
        return res.sendFile(path.resolve(env.STATIC_ASSET_PATH, 'sandbox.html'));
    });

    return router;
}

module.exports = configureEditor;
