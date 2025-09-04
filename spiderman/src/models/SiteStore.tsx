import { AES, enc } from 'crypto-js';
import Swal from 'sweetalert2';
import TokenHelper from '../TokenHelper';
import SiteConstants from './SiteConstants';
import SiteModel from './SiteModel';

class _SiteStore
{

    private data: any = {
        "user": {
            "name": "Student",
            "email": "none",
            "organization": "",
            "toolbox": "default-toolbox.xml",
            "start": "default-start.xml",
            "type": "",
            "code": undefined,
            "className": undefined,
            "classCode": undefined,
            "progLang": null,
            "tinkrUrl": undefined
        },
        "programs": [],
        "classes": [],
        "expiredClasses": [],
        "activeClasses": [],
        "trashcan": [],
        "classId": null
    };
    public impersonateCode?: string;

    constructor()
    {
        this.impersonateCode = (window as any).IMPERSONATE_LOGIN_ID;
    }


    public getBaseURL()
    {
        if (this.impersonateCode != null && this.impersonateCode.length > 0) {
            return "/" + this.impersonateCode;
        }
        return "";
    }

    public initialFetch()
    {
        TokenHelper.setSessionTimeoutTimer();
        if (this.checkFunction(SiteConstants.functions.view_manage_programs)) {
            this._pullPrograms();
            this._pullTrashcan();
        }
        if (this.checkFunction(SiteConstants.functions.view_manage_classes)) {
            this._pullClasses();
        }
    }

    getFunctions = () =>
    {
        // return for impersonation of student
        if (this.impersonateCode) {
            return `${SiteConstants.functions.view_manage_programs}, ${SiteConstants.functions.student_class_info}`;
        }

        const permissions = localStorage.getItem('permissions');

        if (permissions) {
            return this.decryptCode(permissions);
        }
    }

    // returns true of false for a given function
    checkFunction = (func: string) =>
    {
        const allFunctions = this.getFunctions();
        if (!allFunctions) {
            return false;
        }
        return allFunctions.includes(func);
    }

    // translate the content
    public translate(key: string)
    {
        let localLang: any = localStorage.getItem("lang");

        // sets default language as english (en) in local storage in case of unknown/ no language
        if (["en", "hn"].indexOf(localLang) == -1) {
            localLang = "en";
            localStorage.setItem("lang", localLang);
        }

        // replace(" ", "_") is used for some dynamic content where space " " will be replaced by "_"
        const translation = SiteConstants[localLang][key.replace(" ", "_")];

        // return translated content, if not found return the key
        return translation ? translation : key;
    }

    public Copy(object: any)
    {
        return JSON.parse(JSON.stringify(object));
    }

    public getDataUser()
    {
        let user: any = localStorage.getItem("user");

        return this.data.user.organization ? this.Copy(this.data.user) : JSON.parse(user);
    }

    public getDataPrograms()
    {
        return this.Copy(this.data.programs);
    }

    getProgLang()
    {
        return this.data.user.progLang;
    }

    getCode()
    {
        return this.data.user.code;
    }

    getTinkrUrl()
    {
        return this.data.user.tinkrUrl;
    }

    public getDataClasses()
    {
        return this.Copy(this.data.classes);
    }

    public getExpireClasses()
    {
        return this.Copy(this.data.expiredClasses);
    }

    public getActiveClasses()
    {
        return this.Copy(this.data.activeClasses);
    }

    public getDataTrashcan()
    {
        return this.Copy(this.data.trashcan);
    }

    public classCode()
    {
        if (this.data.user.classCode) {
            return this.data.user.classCode.split('');
        }
        return [];
    }

    public className()
    {
        return this.data.user.className;
    }

    public getProjectId(): number | null
    {
        return this.data?.user?.projectId || null;
    }

    // Delete a sketch using project_id and userId(support impersonation)
    public doDelete(projectId: any, userId: string)
    {
        fetch("/api/workspace/trash/" + userId + "/" + projectId, {
            "method": "POST",
            "headers": TokenHelper.getheader()
        }).then(response =>
        {
            if (!response.ok) {
                TokenHelper.errorHandlerSignout(response);
                this.openSwalOkPopup(this.translate("ERROR_DELETING_PROJECT"), SiteConstants.swalIcons.error);
            } else {
                SiteModel.fire(SiteConstants.SiteEvents.delete);
                this._pullPrograms();
                this._pullTrashcan();
            }
        });
    }

    // Restore a sketch using project_id and userId(support impersonation)
    public doRestore(projectId: any, userId: string)
    {
        fetch("/api/workspace/restore/" + userId + "/" + projectId, {
            "method": "POST",
            "headers": TokenHelper.getheader()
        }).then(response =>
        {
            if (!response.ok) {
                TokenHelper.errorHandlerSignout(response);
                this.openSwalOkPopup(this.translate("ERROR_RESTORING_PROJECT"), SiteConstants.swalIcons.error);
            } else {
                SiteModel.fire(SiteConstants.SiteEvents.restore);
                this._pullPrograms();
                this._pullTrashcan();
            }
        }).catch(err => console.log("Error restoring a sketch ", err));
    }

    public doRename(projectId: any, newName: string)
    {
        fetch("/api/workspace/rename/" + projectId, {
            "method": "POST",
            "headers": TokenHelper.getheader(),
            "body": JSON.stringify({
                "name": newName
            })
        }).then(response =>
        {
            if (!response.ok) {
                TokenHelper.errorHandlerSignout(response);
                this.openSwalOkPopup(this.translate("ERROR_RENAMING_PROGRAM"), SiteConstants.swalIcons.error);
            } else {
                this.openSwalOkPopup(this.translate("PROGRAM_NAME_SUCCESSFULLY_RENAMED"), SiteConstants.swalIcons.success);
                SiteModel.fire(SiteConstants.SiteEvents.rename);
                this._pullPrograms();
                this._pullTrashcan();
            }
        }).catch(err => console.log("Error renaming project ", err));
    }

    public doCreateNew(projectName: string, projectType: string | null)
    {

        let requestPath;
        // fill user info in top bar
        if (this.impersonateCode == null) {
            requestPath = "/api/workspace/create";
        } else {
            requestPath = '/api/' + this.impersonateCode + '/workspace/create';
        }

        if (!projectType) {
            projectType = this.data.user.type;
        }
        fetch(requestPath, {
            "method": "POST",
            "headers": TokenHelper.getheader(),
            "body": JSON.stringify({
                "name": projectName,
                "project_type": projectType,
            })
        }).then(response =>
        {
            if (!response || !response.ok) {
                TokenHelper.errorHandlerSignout(response);
                this.openSwalOkPopup(this.translate("FAILED_TO_CREATE_PROJECT"), SiteConstants.swalIcons.error);
                return;
            } else {
                return response.json();
            }
        }).then(sketch =>
        {
            if (sketch) {
                let path = window.location.href.split('/');
                path.pop()
                SiteModel.navigateTo(path.join('/') + '/editor/' + sketch._id);
            }
        }).catch(err => console.log("failed to create project", err));
    }

    public createNewClass(classCode: string, name: string, projectType: number)
    {
        fetch("/api/user/class", {
            "method": "POST",
            "headers": TokenHelper.getheader(),
            "body": JSON.stringify({
                "name": name,
                "foodcode": classCode,
                "project_type": projectType
            })
        }).then(response =>
        {
            if (!response || !response.ok) {
                TokenHelper.errorHandlerSignout(response);
                this.openSwalOkPopup(this.translate("FAILED_TO_CREATE_CLASS"), SiteConstants.swalIcons.error);
                return;
            } else {
                return response.json();
            }
        }).then(sketch =>
        {
            if (sketch) {
                window.location.href = '/editor/' + sketch._id;
            }
        }).catch(err => console.log("failed to create class ", err));
    }

    public async renameStudent(loginId: string, name: string, projectCode: string, showToast, completion)
    {
        await fetch('/api/' + loginId + "/name", {
            method: 'PUT',
            headers: TokenHelper.getheader(),
            body: JSON.stringify({
                name: name,
                projectCode: projectCode
            })
        }).then(async response =>
        {
            const resp = await response.json();
            if (!response || !response.ok) {
                TokenHelper.errorHandlerSignout(response);
                showToast("Error", this.translate(resp.message), SiteConstants.swalIcons.error);
            }
            return resp;
        }).then(async _res =>
        {
            await completion(_res);
        }).catch(reason =>
        {
            console.log("failed to rename student: " + JSON.stringify(reason));
            return null;
        })
    }

    public doOpenClass(classId: any)
    {
        if (classId) {
            SiteModel.navigateTo(window.location.origin + '/class/' + classId + '/students');
        }
    }

    public doOpenClassDetails(classId: any)
    {
        if (classId) {
            SiteModel.navigateTo(window.location.origin + '/class/' + classId + '/details');
        }
    }

    public doOpenTools(classId: any)
    {
        if (classId) {
            SiteModel.navigateTo(window.location.origin + '/class/' + classId + '/tools');
        }
    }

    public doOpenEditClass(classId: any)
    {
        if (classId) {
            SiteModel.navigateTo(window.location.origin + '/class/edit/' + classId);
        }
    }

    public doOpenCurriculum(classId: any)
    {
        if (classId) {
            SiteModel.navigateTo(window.location.origin + '/class/' + classId + '/curriculum');
        }
    }

    public doSignOut()
    {
        SiteStore.removeLocalStorages();
        SiteModel.navigateTo(window.location.origin + "/signout");
    }

    public doTimeout()
    {
        SiteStore.removeLocalStorages();
        SiteModel.navigateTo(window.location.origin + "/signout#timeout");
    }

    public removeLocalStorages = () =>
    {
        localStorage.removeItem("sessionData");
        localStorage.removeItem("access_token");
        localStorage.removeItem("user");
        localStorage.removeItem("permissions");
        localStorage.removeItem("openProgramIds");
        localStorage.removeItem("blueToothTab");
        localStorage.removeItem("blueToothIsConnected");
    }

    public isValidProjectName(name)
    {
        // non-null string with at least one non-whitespace character
        return (name && name.length > 0 && name.replace(/\W/g, '').length > 0);
    }

    public isValidClassName(name)
    {
        // non-null string with at least one non-whitespace character
        return (name && name.length > 0 && name.replace(/\W/g, '').length > 0);
    }

    public fetchClassesAsync(): Promise<any[]>
    {
        return new Promise((resolve, reject) =>
        {
            fetch("/api/user/classes", {
                "headers": TokenHelper.getheader()
            })
                .then(response =>
                {
                    if (!response.ok) {
                        throw new Error('Network response was not ok');
                    }
                    return response.json();
                })
                .then(data =>
                {
                    this.data.classes = data.data.filter(obj => { return !obj.archived });
                    resolve(this.data.classes);
                })
                .catch(error =>
                {
                    console.error("Error fetching classes:", error);
                    reject(error);
                });
        });
    }

    private _pullPrograms() {
        let request;
        if (this.impersonateCode == null) {
            request = fetch("/api/user/sketches", {
                "headers": TokenHelper.getheader()
            });
        } else {
            request = fetch('/api/user/sketches/code/' + this.impersonateCode, {
                "headers": TokenHelper.getheader()
            });
        }
        request.then(response => {
            if (!response.ok) {
                return TokenHelper.errorHandlerSignout(response);
            }
            return response.json();
        }).then(sketches => {
            this.data.programs = sketches.data;
            const iconsCount = Object.keys(SiteConstants.sketchIcons).length;

            this.data.programs.map((program: any) => {
                let language = program.language;
                if (!language || language == "NO_TC") {
                    language = "TC_V1";
                }
                const cd = Number(program.creation_date) || 0;
                const idx = ((cd % iconsCount) + iconsCount) % iconsCount;
                const key = `icon${idx + 1}`;
                program.icon = (SiteConstants.sketchIcons as any)[key];
            });

            SiteModel.fire(SiteConstants.SiteEvents.updatedPrograms);
        }).catch(err => console.log("/api/user/sketches Error ", err));
    }

    // Pull classes of the current user, not required for impersonating user/student
    private _pullClasses()
    {
        let request;
        if (this.impersonateCode == null) {
            request = fetch("/api/user/classes", {
                "headers": TokenHelper.getheader()
            });
            request.then(response =>
            {
                if (!response.ok) {
                    return TokenHelper.errorHandlerSignout(response);
                }
                return response.json();
            }).then(classes =>
            {
                this.data.classes = classes.data.filter(obj => { return !obj.archived });
                this.data.expiredClasses = [];
                this.data.activeClasses = [];

                this.data.classes.forEach(classItem =>
                {
                    if (classItem.expired == true) {
                        this.data.expiredClasses.push(classItem);
                    } else {
                        this.data.activeClasses.push(classItem);
                    }
                });
                SiteModel.fire(SiteConstants.SiteEvents.updatedClasses);
            }).catch(err => console.log("/api/user/classes Error ", err));
        }
    }

    private _pullTrashcan() {
        // populate project tiles
        let request;
        if (this.impersonateCode == null) {
            request = fetch("/api/user/trashcan", {
                "headers": TokenHelper.getheader()
            });
        } else {
            request = fetch('/api/user/trashcan/code/' + this.impersonateCode, {
                "headers": TokenHelper.getheader()
            });
        }
        request.then(response => {
            if (!response.ok) {
                return TokenHelper.errorHandlerSignout(response);
            }
            return response.json();
        }).then(sketches => {
            this.data.trashcan = sketches.data;
            const iconsCount = Object.keys(SiteConstants.sketchIcons).length;

            this.data.trashcan.map((program: any) => {
                let language = program.language;
                if (!language || language == "NO_TC") {
                    language = "TC_V1";
                }
                const cd = Number(program.creation_date) || 0;
                const idx = ((cd % iconsCount) + iconsCount) % iconsCount;
                const key = `icon${idx + 1}`;
                program.icon = (SiteConstants.sketchIcons as any)[key];
            });
            SiteModel.fire(SiteConstants.SiteEvents.updatedTrashcan);
        }).catch(err => console.log("/api/user/trashcan Error ", err));
    }

    public _pullUserInfo(): Promise<void>
    {
        return new Promise((resolve, reject) =>
        {
            let request;
            // fill user info in top bar
            if (this.impersonateCode == null) {
                request = fetch("/api/user/info", {
                    "headers": TokenHelper.getheader()
                });
            } else {
                request = fetch('/api/user/info/code/' + this.impersonateCode, {
                    "headers": TokenHelper.getheader()
                });
            }

            request.then(response =>
            {
                if (!response.ok) {
                    TokenHelper.errorHandlerSignout(response);
                    reject(new Error('Response not OK'));
                    return;
                }
                return response.json();
            })
                .then(userInfo =>
                {
                    if (userInfo.data) {
                        localStorage.setItem("user", JSON.stringify(userInfo.data));
                        if (userInfo.data.user_name) {
                            this.data.user.name = userInfo.data.name || userInfo.data.user_name;
                        }
                        if (userInfo.data.org_name) {
                            this.data.user.organization = userInfo.data.org_name;
                        }
                        if (userInfo.data.project_toolbox) {
                            this.data.user.toolbox = userInfo.data.project_toolbox;
                        }
                        if (userInfo.data.projectId) {
                            this.data.user.projectId = userInfo.data.projectId;
                        }
                        if (userInfo.data.project_type) {
                            this.data.user.type = userInfo.data.project_type;
                        }
                        this.data.user.code = userInfo.data.code;
                        this.data.user.class = userInfo.data.class;
                        this.data.user.className = userInfo.data.className;
                        this.data.user.classCode = userInfo.data.classCode;
                        this.data.user.progLang = userInfo.data.prog_lang;
                        this.data.user.tinkrUrl = userInfo.data.tinkrUrl;
                        this.data.user.isToolsAvailable = userInfo.data.isToolsAvailable;

                        SiteModel.fire(SiteConstants.SiteEvents.updatedUserInfo);
                    }
                    resolve();
                })
                .catch(err =>
                {
                    console.log("/api/user/info Error ", err);
                    reject(err);
                });
        });
    }

    public getActiveAnnouncement = async () =>
    {
        try {
            const response = await fetch('/get-active-announcement');
            const result = await response.json();

            if (response.ok) {
                return result.data;
            } else {
                throw new Error(result.msg);
            }
        } catch (error) {
            return {};
        }
    }

    public doLock(projectId: any, readOnly: boolean)
    {
        fetch("/api/workspace/lock/" + projectId, {
            "method": "POST",
            "headers": TokenHelper.getheader(),
            "body": JSON.stringify({
                "readOnly": readOnly
            })
        }).then(response =>
        {
            if (!response.ok) {
                TokenHelper.errorHandlerSignout(response);
                this.openSwalOkPopup(this.translate("ERROR_LOCKING_PROJECT"), SiteConstants.swalIcons.error);
            } else {
                SiteModel.fire(SiteConstants.SiteEvents.rename);
                this._pullPrograms();
                this._pullTrashcan();
            }
        }).catch(err => console.log("/api/workspace/lock/ Error ", err));
    }

    public doDuplicate(projectId: any, newProjectName: string)
    {
        fetch("/api/workspace/duplicate/" + projectId, {
            "method": "POST",
            "headers": TokenHelper.getheader(),
            "body": JSON.stringify({
                "name": newProjectName
            })
        }).then(response =>
        {
            if (!response || !response.ok) {
                TokenHelper.errorHandlerSignout(response);
                this.openSwalOkPopup(this.translate("FAILED_TO_DUPLICATE_PROJECT"), SiteConstants.swalIcons.error);
                return;
            } else {
                return response.json();
            }
        }).then(sketch =>
        {
            if (sketch) {
                SiteModel.navigateTo('/editor/' + sketch._id);
            }
        }).catch(err => console.log("/api/workspace/duplicate/ Error ", err));
    }

    public doOpen(projectId: any)
    {
        if (this.impersonateCode == null) {
            SiteModel.navigateTo(window.location.origin + '/editor/' + projectId);
        } else {
            SiteModel.navigateTo(window.location.origin + '/' + this.impersonateCode + '/editor/' + projectId);
        }
    }

    // calling api to save multiple students using their projectCodes, classCode & studentNames with validation;
    public async addMultipleUsersInClass(classCode, usersArray)
    {
        try {
            const response = await fetch('/api/add_multiple_users_in_class', {
                method: 'POST',
                "headers": TokenHelper.getheader(),
                body: JSON.stringify({
                    classCode: classCode,
                    users: usersArray
                })
            });

            if (!response.ok) {
                TokenHelper.errorHandlerSignout(response);
            }

            const _response = await response.json();
            return {
                error: _response.error,
                message: _response.error ? this.translate("FAILED_TO_ADD_USER_IN_YOUR_CLASS") : _response.message,
                validationErrors: _response.validationErrors
            };
        } catch (error) {
            return {
                error: true,
                message: this.translate("FAILED_TO_ADD_USER_IN_YOUR_CLASS"),
                validationErrors: null
            };
        }
    }

    public releaseUserFromClass(loginId, completion)
    {
        fetch('/api/release_user_from_class', {
            method: 'POST',
            "headers": TokenHelper.getheader(),
            body: JSON.stringify({
                loginId: loginId
            })
        }).then(response =>
        {
            if (!response || !response.ok) {
                TokenHelper.errorHandlerSignout(response);
                this.openSwalOkPopup(this.translate("FAILED_TO_RELEASE_USER_FROM_YOUR_CLASS"), SiteConstants.swalIcons.error);
            }
            return response.json();
        }).then(async _response =>
        {
            await completion(_response);
        }).catch(reason =>
        {
            return reason.json();
        });
    }
    // end teacher class code 

    // get all project types; not required for impersonating user/student
    public getProjects(completion)
    {
        if (!this.impersonateCode) {
            fetch('/api/getProjects', {
                method: "GET",
                "headers": TokenHelper.getheader()
            }).then(response =>
            {
                if (!response || !response.ok) {
                    TokenHelper.errorHandlerSignout(response);
                    this.openSwalOkPopup(this.translate("FAILED_TO_FIND_PROJECTS"), SiteConstants.swalIcons.error);
                }
                return response.json();
            }).then(async _response =>
            {
                await completion(_response);
            }).catch(reason =>
            {
                return reason.json();
            });
        }
    }

    // get all project types list with active license
    public getLicensedProjects(completion, filterNoTinkrCode = false)
    {
        const url = `/api/get-licensed-project-types?filterNoTinkrCode=${filterNoTinkrCode}`;

        fetch(url, {
            method: "GET",
            headers: TokenHelper.getheader()
        }).then(response =>
        {
            if (!response || !response.ok) {
                TokenHelper.errorHandlerSignout(response);
                this.openSwalOkPopup(this.translate("FAILED_TO_FIND_PROJECTS"), SiteConstants.swalIcons.error);
            }
            return response.json();
        }).then(async _response =>
        {
            await completion(_response);
        }).catch(reason =>
        {
            return reason.json();
        });
    }

    // download file using a temporary element
    download(blob, filename)
    {
        const url = window.URL.createObjectURL(blob);
        const tempElement = document.createElement('a');
        tempElement.style.display = 'none';
        tempElement.href = url;
        tempElement.download = filename;
        document.body.appendChild(tempElement);
        tempElement.click();
        document.body.removeChild(tempElement);
        window.URL.revokeObjectURL(url);
    }

    // download box file using url
    downloadFile(url: string, name: string)
    {
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', name);
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    public archivePrograms()
    {
        let requestPath = "";
        let impersonateCode = (window as any).IMPERSONATE_LOGIN_ID

        if (impersonateCode == null) {
            requestPath = "/api/download/archive/workspace/backup.zip";
        } else {
            requestPath = '/api/' + impersonateCode + '/download/archive/workspace/backup.zip';
        }
        fetch(requestPath, {
            "method": "GET",
            "headers": { 'content-type': 'application/zip, application/octet-stream', "Authorization": `Bearer ${TokenHelper.getAccessToken()}` }
        }).then((response: any) =>
        {
            if (!response.ok) {
                TokenHelper.errorHandlerSignout(response);
                this.openSwalOkPopup(this.translate("ERROR_ARCHIVING_PROGRAMS"), SiteConstants.swalIcons.error);
            } else {
                response.blob().then(blob => SiteStore.download(blob, 'backup.zip'));
            }
        }).catch(err => console.log("api/download/archive/workspace/backup.zip Error ", err));
    }

    // Calling register API
    public registerUser(registerObj, completion)
    {
        fetch('/api/registerUser', {
            "method": "POST",
            "body": JSON.stringify(registerObj),
            "headers": TokenHelper.getheader()
        }).then(response =>
        {
            if (!response.ok) {
                TokenHelper.errorHandlerSignout(response);
            }
            return response.text();
        }).then(async _response =>
        {
            await completion(_response);
        }).catch(err => console.log("/api/registerUser Error ", err));
    }

    // Get list of folders by ID
    public getFolderList(id, completion)
    {
        fetch(`/api/get-curriculum-by-folder-id/${id}`, {
            "method": "GET",
            "headers": TokenHelper.getheader()
        }).then(response =>
        {
            if (!response.ok) {
                throw new Error(response.statusText);
            }
            return response.json();
        }).then(async _response =>
        {
            await completion(_response);
        }).catch(error =>
        {
            console.error('Error fetching folder list:', error);
            this.openSwalOkPopup(this.translate("Failed to find folder"), SiteConstants.swalIcons.error);
        });
    }

    // Gets an embedded URL for an item by ID
    public getEmbededList(id: string, classId: string, action: string, fileName: string, completion)
    {
        // call to backend to get the 
        fetch(`/api/get-embed-url/${id}?classId=${classId}&action=${encodeURIComponent(action)}&fileName=${encodeURIComponent(fileName)}`, {
            "method": "GET",
            "headers": TokenHelper.getheader()
        })
            .then(response =>
            {
                if (!response.ok) throw new Error(response.statusText);
                return response.text();
            })
            .then(async _response =>
            {
                await completion(_response);
            })
            .catch(error =>
            {
                console.error('Error fetching embedded list:', error);
                this.openSwalOkPopup(this.translate("Failed to find folder"), SiteConstants.swalIcons.error);
            });
    }

    // Fetches the folder ID for getting started
    public getGettingStarted(completion)
    {
        fetch('/api/getting-started', {
            method: "GET",
            "headers": TokenHelper.getheader()
        }).then(response =>
        {
            if (!response.ok) {
                TokenHelper.errorHandlerSignout(response);
            }
            return response.json();
        }).then(async gettingStarted =>
        {
            await completion(gettingStarted.data);
        }).catch(reason =>
        {
            console.error("Error in getting started folder:", reason);
            this.openSwalOkPopup(this.translate("Failed to get getting started folder"), SiteConstants.swalIcons.error);
        });
    }

    // Fetches all curriculum details
    public getCurriculumDetails(classId, completion)
    {
        fetch('/api/get-curriculum-details/' + classId, {
            method: "GET",
            "headers": TokenHelper.getheader()
        }).then(response =>
        {
            if (!response.ok) {
                TokenHelper.errorHandlerSignout(response);
            }
            return response.json();
        }).then(async curriculumDetails =>
        {
            await completion(curriculumDetails.data);
        }).catch(reason =>
        {
            console.error("Error in getting curriculum details:", reason);
            this.openSwalOkPopup(this.translate("Failed to get curriculum details"), SiteConstants.swalIcons.error);
        });
    }

    // Fetches all curriculum details
    public getCurriculumDetailsByFolder(folderId, completion)
    {
        fetch('/api/get-curriculum-details-by-folder/' + folderId, {
            method: "GET",
            "headers": TokenHelper.getheader()
        }).then(response =>
        {
            if (!response.ok) {
                TokenHelper.errorHandlerSignout(response);
            }
            return response.json();
        }).then(async curriculumDetails =>
        {
            await completion(curriculumDetails.data);
        }).catch(reason =>
        {
            console.error("Error in getting curriculum details:", reason);
            this.openSwalOkPopup(this.translate("Failed to get curriculum details"), SiteConstants.swalIcons.error);
        });
    }

    // Fetches all curriculum details
    public getAllCurriculumDetails(completion)
    {
        fetch('/api/get-curriculum-details', {
            method: "GET",
            "headers": TokenHelper.getheader()
        }).then(response =>
        {
            if (!response.ok) {
                TokenHelper.errorHandlerSignout(response);
            }
            return response.json();
        }).then(async curriculumDetails =>
        {
            await completion(curriculumDetails.data);
        }).catch(reason =>
        {
            console.error("Error in getting curriculum details:", reason);
            this.openSwalOkPopup(this.translate("Failed to get curriculum details"), SiteConstants.swalIcons.error);
        });
    }

    public setProgress(classId, modId, count, completion)
    {
        fetch('/api/mod-progress/' + modId + "/" + classId, {
            method: "PUT",
            "headers": TokenHelper.getheader(),
            body: JSON.stringify({ times_viewed: count })
        }).then(response =>
        {
            if (!response.ok) {
                TokenHelper.errorHandlerSignout(response);
            }
            completion();
        }).catch(reason =>
        {
            console.error("Error in getting curriculum details:", reason);
            this.openSwalOkPopup(this.translate("Failed to get curriculum details"), SiteConstants.swalIcons.error);
        });
    }

    public getProgress(classId, completion)
    {
        fetch('/api/mod-progress/' + classId, {
            method: "GET",
            "headers": TokenHelper.getheader()
        }).then(response =>
        {
            if (!response.ok) {
                TokenHelper.errorHandlerSignout(response);
            }
            return response.json();
        }).then(async value =>
        {
            await completion(value.data);
        }).catch(reason =>
        {
            console.error("Error in getting curriculum details:", reason);
            this.openSwalOkPopup(this.translate("Failed to get curriculum details"), SiteConstants.swalIcons.error);
        });
    }

    // Fetches all curriculum details
    public getAllCurriculum(classId, completion)
    {
        fetch('/api/get-curriculum/' + classId, {
            method: "GET",
            "headers": TokenHelper.getheader()
        }).then(response =>
        {
            if (!response.ok) {
                TokenHelper.errorHandlerSignout(response);
            }
            return response.json();
        }).then(async curriculumList =>
        {
            await completion(curriculumList.data);
        }).catch(reason =>
        {
            console.error("Error in getting all curriculum:", reason);
            this.openSwalOkPopup(this.translate("Failed to find curriculum"), SiteConstants.swalIcons.error);
        });
    }

    // Download Curriculum files
    public getDownloadFileUrl(id: string, classId: string, action: string, name: string, completion: (downloadLink: string) => void)
    {
        fetch(`/api/get-download-file-url/${id}?classId=${classId}&action=${action}&fileName=${encodeURIComponent(name)}`, {
            method: "GET",
            headers: TokenHelper.getheader()
        })
            .then(response =>
            {
                if (!response.ok) throw new Error(response.statusText);
                return response.text();
            })
            .then(async downloadLink =>
            {
                await completion(downloadLink);
            })
            .catch(error =>
            {
                console.error('Error fetching download URL:', error);
                this.openSwalOkPopup(this.translate("Failed to retrieve download URL"), SiteConstants.swalIcons.error);
            });
    }

    // Download Curriculum folder
    public getDownloadFolderUrl(id: string, name: string, classId: string, action: string, completion: (downloadLink: string) => void)
    {
        fetch(`/api/get-download-folder-url/${id}?classId=${classId}&action=${action}&folderName=${encodeURIComponent(name)}`, {
            method: "POST",
            headers: TokenHelper.getheader(),
            body: JSON.stringify({ name: name })
        })
            .then(response =>
            {
                if (!response.ok) throw new Error(response.statusText);
                return response.text();
            })
            .then(async downloadLink =>
            {
                await completion(downloadLink);
            })
            .catch(error =>
            {
                console.error('Error fetching download URL:', error);
                this.openSwalOkPopup(this.translate("Failed to retrieve download URL"), SiteConstants.swalIcons.error);
            });
    }

    // Method to send OTP to the current user's email
    public sendOtp(completion)
    {
        fetch('/api/send-otp', {
            method: "PUT",
            headers: TokenHelper.getheader()
        }).then(response =>
        {
            if (!response.ok) {
                TokenHelper.errorHandlerSignout(response);
                throw new Error('Failed to send OTP');
            }
            return response.text();
        }).then(responseText =>
        {
            completion(true, responseText);
        }).catch(error =>
        {
            console.error("Error sending OTP: ", error);
            this.openSwalOkPopup(this.translate("Failed to send OTP"), SiteConstants.swalIcons.error);
            completion(false, null);
        });
    }

    // Method to verify the OTP entered by the user
    public verifyOtp(otp, completion)
    {
        fetch('/api/verify-otp', {
            method: "PUT",
            headers: TokenHelper.getheader(),
            body: JSON.stringify({ otp })
        }).then(response =>
        {
            if (!response.ok) {
                TokenHelper.errorHandlerSignout(response);
                throw new Error('Error verifying OTP');
            }
            return response.json();
        }).then(responseData =>
        {
            completion(true, responseData);
        }).catch(error =>
        {
            console.error("Error verifying OTP: ", error);
            this.openSwalOkPopup(this.translate("Error verifying OTP"), SiteConstants.swalIcons.error);
            completion(false, null);
        });
    }

    // Method to update account profile
    public updateProfile(userEmail, firstName, lastName, phoneNumber, completion)
    {
        const requestBody = JSON.stringify({ userEmail, firstName, lastName, phoneNumber });

        fetch('/api/edit-profile', {
            method: "PUT",
            headers: TokenHelper.getheader(),
            body: requestBody
        }).then(response => response.json())
            .then(responseData =>
            {
                if (!responseData.status) {
                    completion(false, responseData);
                } else {
                    completion(true, responseData);
                }
            }).catch(error =>
            {
                console.error("Error updating profile: ", error);
                completion(false, null);
            });
    }

    // Fetches all articles
    public getAllArticle = (completion) =>
    {
        let requestPath = "/api/search-article";

        if (this.impersonateCode) {
            requestPath = `/api/search-article/${this.impersonateCode}`;
        }

        fetch(requestPath, {
            method: "GET",
            headers: TokenHelper.getheader()
        })
            .then(response =>
            {
                if (!response.ok) {
                    TokenHelper.errorHandlerSignout(response);
                    console.error("Failed to fetch articles");
                    this.openSwalOkPopup(this.translate("Failed to fetch articles"), SiteConstants.swalIcons.error);
                    throw new Error('Failed to fetch articles');
                }
                return response.json();
            })
            .then(data =>
            {
                completion(data);
            })
            .catch(error =>
            {
                console.error("Error fetching articles:", error);
                this.openSwalOkPopup(this.translate("Failed to fetch articles"), SiteConstants.swalIcons.error);
            });
    }

    // Fetches all tickets
    public getAllTickets(showToast, completion: (response: any) => void)
    {
        fetch('/api/search-ticket', {
            method: "GET",
            headers: TokenHelper.getheader()
        }).then(async response =>
        {
            if (!response.ok) {
                const resp = await response.json();
                showToast("Error", this.translate(resp.msg), "error");
            } else {
                return await response.json();
            }
        }).then(data =>
        {
            completion(data);
        });
    }

    // Creates a support ticket with the provided form data
    public createSupportTicket(formData: FormData, showToast: (summary: string, detail: string, severity: "success" | "info" | "warn" | "error") => void): Promise<any>
    {
        return fetch("/api/create-ticket", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${TokenHelper.getAccessToken()}`,
            },
            body: formData,
        })
            .then(response =>
            {
                if (!response.ok) {
                    return response.json().then(errorResponseData =>
                    {
                        const errorMessage = this.translate(errorResponseData.msg) || "Failed to create ticket";
                        showToast("Error", errorMessage, "error");
                        throw new Error(errorMessage);
                    });
                }
                return response.json();
            })
            .then(responseData =>
            {
                showToast("Success", this.translate("Ticket created successfully"), "success");
                return responseData;
            })
            .catch(err =>
            {
                console.error("Error in creating support ticket:", err.message || err);
            });
    }

    // Creates a reply for a ticket with the provided form data
    public createTicketReply(formData: FormData): Promise<any>
    {
        return fetch("/api/create-ticket-reply", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${TokenHelper.getAccessToken()}`,
            },
            body: formData,
        })
            .then(response =>
            {
                if (!response.ok) {
                    return response.json().then(errorResponseData =>
                    {
                        const errorMessage = this.translate(errorResponseData.msg) || "Failed to send reply";
                        this.openSwalOkPopup(errorMessage, SiteConstants.swalIcons.error);
                        throw new Error(errorMessage);
                    });
                }
                return response.json();
            })
            .then(responseData =>
            {
                this.openSwalOkPopup(this.translate("Reply sent successfully"), SiteConstants.swalIcons.success);
                return responseData;
            })
            .catch(err =>
            {
                console.error("Error in sending ticket reply:", err.message || err);
            });
    }

    // Searches for articles by title
    public searchArticleByTitle(completion: (response: any) => void)
    {
        return fetch('/api/search-article', {
            method: "GET",
            headers: TokenHelper.getheader()
        }).then(response =>
        {
            if (!response.ok) {
                console.error("Failed to get article", response);
                this.openSwalOkPopup(this.translate("Failed to get articles"), SiteConstants.swalIcons.error);
                throw new Error('Failed to get articles');
            }
            return response.json();
        }).then(data =>
        {
            return completion(data);
        }).catch(err =>
        {
            console.error("Error in articles fetching:", err);
            this.openSwalOkPopup(this.translate("Error articles fetching"), SiteConstants.swalIcons.error);
            throw err;
        });
    }

    // Fetches a ticket by its ID
    public getTicketById(ticketId, completion)
    {
        fetch(`/api/get-ticket/${ticketId}`, {
            "method": "GET",
            "headers": TokenHelper.getheader()
        }).then(response =>
        {
            if (!response.ok) {
                throw new Error('Failed to fetch ticket');
            }
            return response.json();
        }).then(responseData =>
        {
            completion(true, responseData);
        }).catch(error =>
        {
            console.error('Error fetching ticket by ID:', error);
            this.openSwalOkPopup(this.translate("Failed to fetch ticket"), SiteConstants.swalIcons.error);
            completion(false, null);
        });
    }

    // Fetches a Zoho file by URL
    public getZohoFile(url, completion)
    {
        fetch(`/api/get-zoho-file?url=${url}`, {
            method: "GET",
            headers: TokenHelper.getheader()
        })
            .then(response =>
            {
                if (!response.ok) {
                    throw new Error('Failed to fetch attachment');
                }
                return response.blob();
            })
            .then(blob =>
            {
                completion(true, blob);
            })
            .catch(error =>
            {
                console.error('Error fetching attachment by ID:', error);
                this.openSwalOkPopup(this.translate("Failed to fetch attachment"), SiteConstants.swalIcons.error);
                completion(false, null);
            });
    }

    // Fetches an article by its ID
    public getArticleById(articleId, completion)
    {
        fetch(`/api/get-article/${articleId}`, {
            "method": "GET",
            "headers": TokenHelper.getheader()
        }).then(response =>
        {
            if (!response.ok) {
                throw new Error('Failed to fetch ticket');
            }
            return response.json();
        }).then(responseData =>
        {
            completion(true, responseData);
        }).catch(error =>
        {
            console.error('Error fetching ticket by ID:', error);
            this.openSwalOkPopup(this.translate("Failed to fetch ticket"), SiteConstants.swalIcons.error);
            completion(false, null);
        });
    }

    // Fetches a thread by its ticket and thread ID
    public getThreadByThreadId(ticketId: string, threadId: string, completion: (success: boolean, responseData?: any) => void)
    {
        fetch(`/api/get-thread/${ticketId}/${threadId}`, {
            method: "GET",
            headers: TokenHelper.getheader()
        })
            .then(response =>
            {
                if (!response.ok) {
                    throw new Error('Failed to fetch thread');
                }
                return response.json();
            })
            .then(responseData =>
            {
                completion(true, responseData);
            })
            .catch(error =>
            {
                console.error('Error fetching thread by ID:', error);
                this.openSwalOkPopup(this.translate("Failed to fetch thread"), SiteConstants.swalIcons.error);
                completion(false, null);
            });
    }

    // Create new class
    public createClass = async (showToast, className: string, classCode: string, projectId: Number, classDuration: string, startDate: string, endDate: string) =>
    {
        try {
            const response = await fetch('/class/create', {
                method: "POST",
                body: JSON.stringify({
                    className,
                    classCode,
                    projectId,
                    classDuration,
                    startDate,
                    endDate
                }),
                headers: TokenHelper.getheader()
            });
            if (!response.ok) {
                TokenHelper.errorHandlerSignout(response);
            }
            const jsonResponse = await response.json();
            showToast(jsonResponse.status ? 'Success' : 'Error', this.translate(jsonResponse.code), jsonResponse.status ? 'success' : 'error');
            return jsonResponse.status;
        } catch (err) {
            console.log("class create Error ", err);
        }
    };

    // Update new class
    public updateClass = async (showToast, classId: Number, className: string, classCode: string, classDuration: string, startDate: string, endDate: string) =>
    {
        try {
            const response = await fetch('/class/update/' + classId, {
                method: "PUT",
                body: JSON.stringify({
                    className,
                    classCode,
                    classDuration,
                    startDate,
                    endDate
                }),
                headers: TokenHelper.getheader()
            });
            if (!response.ok) {
                TokenHelper.errorHandlerSignout(response);
            }
            const jsonResponse = await response.json();
            showToast(jsonResponse.status ? 'Success' : 'Error', this.translate(jsonResponse.code), jsonResponse.status ? 'success' : 'error');
            return jsonResponse.status;
        } catch (err) {
            console.log("class update Error ", err);
        }
    };

    // Fetches the class roster for a given class ID
    public fetchClassRoster(classId)
    {
        return new Promise((resolve, reject) =>
        {

            fetch(`/api/user/class/${classId}/roster`, {
                method: "GET",
                headers: TokenHelper.getheader()
            })
                .then(response =>
                {
                    if (!response.ok) {
                        throw new Error('Failed to fetch class roster');
                    }
                    return response.json();
                })
                .then(data =>
                {
                    if (data && data.data) {
                        resolve(data.data);
                    } else {
                        reject(new Error('No data found for class roster'));
                    }
                })
                .catch(error =>
                {
                    console.error('Error fetching class roster:', error);
                    reject(error);
                });
        });
    }

    // Fetches URLs for the teacher
    getTeacherUrls = async (): Promise<any> =>
    {
        const response = await fetch(`/api/get-tinkrcode-urls`, {
            method: "GET",
            headers: TokenHelper.getheader()
        });

        if (!response.ok) {
            const errorText = `HTTP error! Status: ${response.status}`;
            console.error(errorText);
        }

        const data = await response.json();
        return data;
    }

    public async updateLoginTimer(classId: string, loginTimer: number, completion)
    {
        await fetch(`/api/class/${classId}/login-timer`, {
            method: 'PUT',
            headers: TokenHelper.getheader(),
            body: JSON.stringify({ login_timer: loginTimer })
        }).then(async response =>
        {
            const resp = await response.json();
            if (!response.ok) {
                TokenHelper.errorHandlerSignout(response);
                this.openSwalOkPopup(this.translate(resp.message), SiteConstants.swalIcons.error);
            }
            completion(resp);
        }).catch(reason =>
        {
            console.error("Failed to update login timer: " + JSON.stringify(reason));
        });
    }

    // Shares a sketch (Program) with specified user IDs
    public shareSketches(userIds: string[], projectName: string, projectType: string, program: string, showToast: (summary: string, detail: string, severity?: "success" | "info" | "warn" | "error") => void): Promise<void>
    {
        const requestPath = '/api/workspace/share-sketch';
        const requestBody = JSON.stringify({
            userIds,
            projectName,
            projectType,
            program,
        });

        return fetch(requestPath, {
            method: "POST",
            headers: TokenHelper.getheader(),
            body: requestBody
        })
            .then(response =>
            {
                return response.json().then(data => ({
                    status: response.ok,
                    data,
                }));
            })
            .then(({ status, data }) =>
            {
                if (!status) {
                    const errorMessage = this.translate(data.msg) || "Failed to upload program";
                    showToast("Error", errorMessage, "error");
                    throw new Error(data.msg);
                }
                showToast("Success", this.translate(data.msg), "success");
                return Promise.resolve();
            })
            .catch(error =>
            {
                console.error("Error sharing sketches: ", error);
                showToast("Error", "Failed to share the program", "error");
                return Promise.reject(error);
            });
    }

    // Validate class code
    public validateClassCode = async (classCode: string): Promise<{ success: boolean, errorMessage?: string }> =>
    {
        try {
            const response = await fetch(`/validate-class-code?classCode=${classCode}`, {
                method: 'GET',
                headers: TokenHelper.getheader(),
            });

            if (response.ok) {
                return { success: true };
            } else {
                const errorCode = await response.text();
                const errorMessage = this.translate(errorCode);
                return { success: false, errorMessage };
            }
        } catch (error) {
            console.error('Error validating class code:', error);

            let errorMessage;
            if (error instanceof Error) {
                errorMessage = this.translate(error.message);
            } else {
                errorMessage = this.translate('Error validating class code');
            }

            return { success: false, errorMessage };
        }
    }

    public async getToolsByProject(projectId: any)
    {
        try {
            const response = await fetch(`/api/get-tools-by-project/${projectId}`, {
                method: "GET",
                headers: TokenHelper.getheader()
            });

            if (!response.ok) {
                TokenHelper.errorHandlerSignout(response);
                this.openSwalOkPopup(this.translate("ERROR_FETCHING_TOOLS"), SiteConstants.swalIcons.error);
                return [];
            }

            const result = await response.json();
            if (result.data && result.data.length > 0) {
                return result.data;
            } else {
                return [];
            }
        } catch (err) {
            console.log("/api/get-tools-by-project/ Error", err);
            this.openSwalOkPopup(this.translate("ERROR_FETCHING_TOOLS"), SiteConstants.swalIcons.error);
            return [];
        }
    }

    // opens SWAL popup with OK message
    openSwalOkPopup(msg, icons, showCancelButton = false, confirmButtonText = "OK")
    {
        return Swal.fire({
            title: msg,
            icon: icons,
            confirmButtonText: this.translate(confirmButtonText),
            showCancelButton: showCancelButton,
            cancelButtonText: this.translate("Cancel"),
            customClass: {
                confirmButton: 'swal-confirmButtonColor',
                cancelButton: 'swal-cancelButtonColor'
            },
            reverseButtons: true,
            allowOutsideClick: () => !Swal.isLoading()
        });
    }

    /**
    * This is a method to open swal popup with input field
    *
    * @namespace
    * @param {string} title - title of popup.
    * @param {string} input - input type (text, none).
    * @param {string} icon - swalIcon - success, error, warning.
    * @param {string} html - popup text in html.
    * @param {boolean} showCancelButton - show/hide cancel button.
    * @param {string} confirmButtonText - text of confirm button.
    * @param {function} preConfirm - preconfirm function for additional checks for all functitonalities.
    * @param {string} validationMessage - input field validation message.
    * @param {boolean} onlyDelete - to check if popup is for delete or rename
    *
    **/

    swalInputPopup(title, input, icon, html, showCancelButton, confirmButtonText, cancelButtonText, preConfirm: (inputValue: any) => void, validationMessage, onlyDelete = true)
    {
        return Swal.fire({
            title: title,
            input: input,
            icon: icon,
            inputAttributes: {
                autocapitalize: 'off'
            },
            html: html,
            showCancelButton: showCancelButton,
            confirmButtonText: confirmButtonText,
            cancelButtonText: cancelButtonText,
            customClass: {
                confirmButton: 'swal-confirmButtonColor',
                cancelButton: 'swal-cancelButtonColor'
            },
            showLoaderOnConfirm: true,
            preConfirm: preConfirm,
            allowOutsideClick: () => false,
            inputValidator: (value) =>
            {
                if (!value) {
                    return validationMessage;
                } else if (onlyDelete && value.trim().toLowerCase() !== "delete") {
                    return validationMessage;
                } else {
                    return "";
                }
            }
        });
    }

    decryptCode = (encodedString: any) =>
    {
        try {
            // get encrypted string and key from the encodedString
            const encryptedString = encodedString.split('.')[0];
            const encryptionKey = encodedString.split('.')[1];

            // Decrypt the encrypted message
            const decryptedBytes = AES.decrypt(encryptedString.replaceAll(' ', "+"), encryptionKey);

            // Convert the decrypted bytes to a readable string
            const decryptedString = decryptedBytes.toString(enc.Utf8);

            return JSON.parse(decryptedString);
        } catch (error) {
            this.doSignOut();
        }
    }

}

let SiteStore = new _SiteStore();

export default SiteStore;
