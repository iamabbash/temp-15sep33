import BaseComponent from "../BaseComponent";
import SiteModel from "../../models/SiteModel";
import DashboardActions from "../DashboardActions";
import ProgramTiles from "../../containers/ProgramTiles";
import SiteConstants from "../../models/SiteConstants";
import { Fragment, h } from "preact";
import SiteStore from "../../models/SiteStore";
import CodeImageContainer from "../../containers/CodeImageContainer";
import FoodConstants from "../../models/FoodConstants";
import TopBar from "../TopBar";
import { Dialog } from 'primereact/dialog';
import { Toast } from 'primereact/toast';
import SideBar from "../SideBar";
import AnnouncementBanner from "../AnnouncementBanner";
import ToolScreen from "../ToolScreen";

export class Dashboard extends BaseComponent {
    private toast: Toast | null = null;
    constructor() {
        super();

        function pullState() {
            return {
                "tab": SiteModel.state.tab,
                "className": SiteStore.className(),
                "classCode": SiteStore.classCode() || [],
                "errMsg": SiteStore.translate("LOADING"),
                "isDashboardPage": window.location.href.indexOf("/dashboard") > -1,
                "hasAdminAccess": SiteStore.checkFunction(SiteConstants.functions.view_admin_panel) || SiteStore.checkFunction(SiteConstants.functions.view_admin_panel_for_own_organization),
                "hasTeacherAccess": SiteStore.checkFunction(SiteConstants.functions.view_manage_classes),
                "hasProgramAccess": SiteStore.checkFunction(SiteConstants.functions.view_manage_programs),
                "canCreateTeacher": SiteStore.checkFunction(SiteConstants.functions.create_teacher_account),
                "canCreateTicket": SiteStore.checkFunction(SiteConstants.functions.can_create_support_ticket),
                "isStudentView": SiteStore.checkFunction(SiteConstants.functions.student_class_info),
                "hasToolScreenAccess": SiteStore.checkFunction(SiteConstants.functions.manage_tools),
                "isUserInfoFetched": false,
                "showExpiredClasses": false,
                "fromCurriculum": false,
                "isTinkRcodeDialogVisible": false,
                "tinkRcodeOptions": [],
                "hasBanner": sessionStorage.getItem("announcement")
            };
        }
        this.state = pullState();
        SiteModel.listen(this, SiteModel.EvtTabNavigation, () => this.setState(pullState));
        SiteModel.listen(this, SiteConstants.SiteEvents.updatedUserInfo, () => this.setState(pullState));
        this.handleTinkRcodeClick = this.handleTinkRcodeClick.bind(this);

        SiteModel.listen(this, SiteConstants.SiteEvents.delete, () => {
            SiteStore.openSwalOkPopup(SiteStore.translate("DELETED_PROGRAM"), SiteConstants.swalIcons.success)
        });

        SiteModel.listen(this, SiteConstants.SiteEvents.restore, () => {
            SiteStore.openSwalOkPopup(SiteStore.translate("RESTORED_PROGRAM"), SiteConstants.swalIcons.success)
        });
    }

    // Fetch user information on component mount
    componentDidMount() {
        SiteStore._pullUserInfo()
            .then(() => {
                this.setState({
                    isUserInfoFetched: true,
                    fromCurriculum: sessionStorage.getItem('fromCurriculum') === 'true'
                });
            });

        const currentUrl = window.location.href;
        const urlWithoutParams = currentUrl.split('?')[0];
        if (currentUrl !== urlWithoutParams) {
            window.history.replaceState({}, document.title, urlWithoutParams);
        }
    }

    showToast(summary: string, detail: string, severity: 'success' | 'info' | 'warn' | 'error' = 'info') {
        if (this.toast) {
            this.toast.show({ severity, summary, detail, life: 3000 });
        } else {
            console.error("Toast reference is null.");
        }
    }

    public handleTinkRcodeClick = async () => {
        const progLang = SiteStore.getProgLang();

        // handle url for student
        if (this.state.isStudentView) {
            switch (progLang) {
                // Do nothing, if No TinkRcode
                case SiteConstants.progLangs.NO_TC:
                    break;

                // Redirect to new urls
                default:
                    this.goToTinkRcode_V1();
                    break;
            }
        } else if (this.state.hasTeacherAccess) {
            // handle urls for teacher
            // const resp: any = await SiteStore.getTeacherUrls();

            // if (resp.error) {
            //     this.showToast("Error", SiteStore.translate("ERROR_FINDING_URLS"), "error");
            // } else if (resp.data.length == 0) {
            //     this.showToast("Error", SiteStore.translate("NO_ACTIVE_LICENSES"), "error");
            // } else if (resp.data.length == 1 && resp.data[0].prog_language == SiteConstants.progLangs.NO_TC) {
            //     this.showToast("Info", SiteStore.translate("PROGRAMMING_NOT_REQUIRED"), "info");
            // } else {
            //     this.goToTinkRcode_V1();
            // }
            this.goToTinkRcode_V1();
        } else if (this.state.hasAdminAccess) {
            // handle url for admin
            SiteModel.navigateTo(SiteModel.DefaultPagePaths.admin);
        }
    }

    renderTinkRcodeDialog() {
        const filteredTinkRcodeOptions = this.state.tinkRcodeOptions.filter(option => option.prog_language !== SiteConstants.progLangs.NO_TC);
        return (
            <Dialog
                header="Select a TinkRcode Version"
                visible={this.state.isTinkRcodeDialogVisible}
                style={{ width: '30vw', minWidth: '400px' }}
                onHide={() => this.setState({ isTinkRcodeDialogVisible: false })}
                draggable={false}
                contentClassName="dialog-content dialog-content-custom"
            >
                <ul className="dialog-list">
                    {filteredTinkRcodeOptions.map((option, index) => (
                        <li key={index} className="dialog-list-item">
                            <a
                                href={option.url || '#'}
                                onClick={e => this.handleTinkRcodeOptionClick(e, option)}
                            >
                                {option.prog_language}
                            </a>
                        </li>
                    ))}
                </ul>
            </Dialog>
        );
    }

    handleTinkRcodeOptionClick = (e, option) => {
        e.preventDefault();
        this.setState({ isTinkRcodeDialogVisible: false });

        if (option.url) {
            window.location.href = option.url;
        } else if (option.prog_language === SiteConstants.progLangs.NO_TC) {
            SiteStore.openSwalOkPopup("Your project does not require any programming", SiteConstants.swalIcons.info);
        } else {
            this.goToTinkRcode_V1();
        }
    };

    public createNewClass() {
        window.location.href = '/class/new';
    }

    // Navigates to the TinkRcode programs page
    public goToTinkRcode_V1 = () => {
        this.setState({ tab: SiteConstants.SiteTabs.programs });
        if (SiteStore.impersonateCode) {
            window.location.href = `/${SiteStore.impersonateCode}/dashboard#Programs`;
        } else {
            SiteModel.navigateTo(SiteModel.DefaultPagePaths.programs);
        }
        SiteModel.fire(SiteModel.EvtPageNavigation);
    }

    public handleCurriculumClick = () => {
        SiteStore.swalInputPopup(
            'Please select a class first',
            null,
            'info',
            '',
            false,
            'OK',
            '',
            () => {
                sessionStorage.setItem('fromCurriculum', 'true');
                this.setState({ tab: SiteConstants.SiteTabs.classes, fromCurriculum: true });
                SiteModel.navigateTo(SiteModel.DefaultPagePaths.classes);
                SiteModel.fire(SiteModel.EvtPageNavigation);
            },
            '',
            false
        );
    };

    // Navigates to the classes management page
    public gotoClasses = () => {
        this.setState({
            tab: SiteConstants.SiteTabs.classes,
            fromCurriculum: false
        });
        sessionStorage.removeItem('fromCurriculum');
        SiteModel.navigateTo(SiteModel.DefaultPagePaths.classes);
        SiteModel.fire(SiteModel.EvtPageNavigation);
    }

    // Opens the 'Getting Started' guide for teachers
    public gotoGettingStarted = () => {
        window.open("res/pdf/Teacher_Account_Guide.pdf", '_blank');
    }

    public gotocreateTickets = () => {
        const ticketsPath = window.location.origin + SiteModel.DefaultPagePaths.supportTicket;
        SiteModel.navigateTo(ticketsPath);
    }

    handleNoAccessPopup = () => {
        this.showToast("Info", SiteStore.translate("NO_CREATE_SUPPORT_ACCESS"), "info");
    }

    public render(props: any) {
        // get predefined title or set title empty
        let title = this.state.tab.replace('%20', ' ');
        if (title === SiteConstants.SiteTabs.home) {
            return this.renderNewHomePage();
        }

        // Render method to decide which components and views to display based on permissions and state
        if (!SiteStore.checkFunction(SiteConstants.functions.view_manage_programs)
            && this.state.isDashboardPage && this.state.hasAdminAccess) {
            if (this.state.isUserInfoFetched) {
                SiteModel.navigateTo(SiteModel.DefaultPagePaths.admin);
            }
            return (
                <div class="main-area">
                    <div class="section-container"></div>
                </div>
            );
        } else {
            let dashboardActions;
            if (title === SiteConstants.SiteTabs.programs) {
                dashboardActions = <DashboardActions />
            } else if (title === SiteConstants.SiteTabs.classes) {
                // Call teacher page if user has access or call permission error page

                const queryString = window.location.search;
                const urlParams = new URLSearchParams(queryString);
                const err = urlParams.get('err');

                if (err) {
                    return this.renderErrorMsg(err);
                }

                if (SiteStore.checkFunction(SiteConstants.functions.view_manage_classes)) {
                    dashboardActions = <DashboardActions classList={true} showExpiredClasses={this.state.showExpiredClasses} />
                    let classId = SiteModel.state.classId;
                    if (classId) {
                        return this.renderClassRoster(classId);
                    }
                } else {
                    return this.renderErrorMsg("PERMISSION_ERROR");
                }
            } else if (title == SiteConstants.SiteTabs.classInfo) {
                return this.renderClassInfo();
            } else if (title == SiteConstants.SiteTabs.registerUser) {
                // Call registration page if user has access or call permission error page
                if (SiteStore.checkFunction(SiteConstants.functions.create_teacher_account)) {
                    return this.renderUserRegistration();
                } else {
                    return this.renderErrorMsg("PERMISSION_ERROR");
                }
            } else if (title == SiteConstants.SiteTabs.tools) {
                return this.renderStudentTools();
            } else if (title == "") {
                return this.renderErrorMsg("DB_ERR_005");
            }

            return (
                <div>
                    <TopBar selectedMenuItem={title} displayMenu={true} />
                    {title === SiteConstants.SiteTabs.classes ? <SideBar selectedMenuItem={title} /> : ""}
                    {title === SiteConstants.SiteTabs.programs ? <SideBar selectedMenuItem={title} /> : ""}
                    {title === SiteConstants.SiteTabs.trashcan ? <SideBar selectedMenuItem={title} /> : ""}
                    <div>
                    </div>
                    <div class="main-area">
                        <ProgramTiles
                            key={`program-tiles-${this.state.fromCurriculum}`}
                            source={title}
                            showExpiredClasses={this.state.showExpiredClasses}
                            fromCurriculum={this.state.fromCurriculum}
                        />
                        {dashboardActions}
                    </div>
                </div>
            );
        }
    }

    private renderClassInfo() {
        let fruit = FoodConstants.foods;

        let selection = [...this.state.classCode.keys()].map(index => {
            return {
                index: index,
                url: fruit[this.state.classCode[index]]
            }
        });

        return (
            <Fragment>
                <TopBar selectedMenuItem="Class-Info" displayMenu={true} />
                <div className="main-area">
                    <div className="section-container">
                        <div className="centered">
                            <div className="section">
                                <h2>{SiteStore.translate("CLASS_INFO")}</h2>
                            </div>
                            <fieldset className="m-t-20p">
                                <div style="text-align: center">
                                    {this.state.className}
                                    <CodeImageContainer selection={selection} />
                                    ({this.state.classCode})
                                </div>
                            </fieldset>
                        </div>
                    </div>
                </div>
            </Fragment>
        );
    }

    // Renders the dashboard's home page with tiles
    private renderNewHomePage() {
        const progLang = SiteStore.getProgLang();
        const code = SiteStore.getCode();
        const disableTinkRcodeButton = progLang === SiteConstants.progLangs.NO_TC && code !== null;
        let title = this.state.tab.replace('%20', ' ');
        const userData = SiteStore.getDataUser();
        const isToolsAvailable = userData ? userData.isToolsAvailable : false;


        // Avoid recursive call by handling the condition properly
        if (title === SiteConstants.SiteTabs.home) {
            title = 'Home'; // Set to a non-matching value to avoid recursion
        }

        const tiles: JSX.Element[] = [];

        if (this.state.hasTeacherAccess) {
            tiles.push(
                <div className="dashboard-tile tile1" onClick={() => this.gotoClasses()}>
                    <img src="/res/icons/dashboard/classes_main.svg" alt="Icon" />
                    <span>Classes</span>
                </div>
            );
        }

        if (this.state.hasProgramAccess) {
            tiles.push(
                <div className="dashboard-tile tile2"
                    onClick={!disableTinkRcodeButton ? this.handleTinkRcodeClick : undefined}
                    style={disableTinkRcodeButton ? { pointerEvents: 'none' } : {}}>
                    <img src="/res/icons/dashboard/TinkRcode Main.svg" alt="Icon" />
                    <span>TinkRcode</span>
                </div>
            );
        }

        if (this.state.isStudentView && isToolsAvailable) {
            tiles.push(
                <div className="dashboard-tile tile1" onClick={() => SiteModel.goToToolsPage()}>
                    <img src="/res/icons/dashboard/Tools.svg" alt="Icon" />
                    <span>Tools</span>
                </div>
            );
        }

        if (this.state.canCreateTicket || this.state.hasAdminAccess) {
            tiles.push(
                <div className="dashboard-tile tile3" onClick={() => SiteModel.gotoGettingStarted()}>
                    <img src="/res/icons/dashboard/support_articles_dashboard.svg" alt="Icon" />
                    <span>Support</span>
                </div>
            );
        }

        if (this.state.hasAdminAccess) {
            tiles.push(
                <div className="dashboard-tile tile4" onClick={() => SiteModel.navigateTo(SiteModel.DefaultPagePaths.admin)}>
                    <img width={140} src="/res/icons/dashboard/Admin_Panel.svg" alt="Icon" />
                    <span>Admin Panel</span>
                </div>
            );
        }

        const tileClass = tiles.length === 4 ? "dashboard-tile-grid" : "dashboard-tile-row";


        return (
            <div>
                <TopBar selectedMenuItem="Home" displayMenu={true} />
                <div className="main-area">
                    <AnnouncementBanner position="Dashboard" />
                    <div className={this.state.hasBanner == 'true' ? 'new-dashboard' : 'new-dashboard full-height'}>
                        <div className={tileClass}>
                            {tiles}
                        </div>
                    </div>
                </div>
                {this.renderTinkRcodeDialog()}
                <Toast ref={el => this.toast = el} />
            </div>
        );
    }

    private renderUserRegistration() {
        let projectTypes = (window as any).PROJECT_TYPES;
        let errorStr = '';
        // Error message string similar to previous funtionality
        let errorMessages = {
            "success": "success",
            "account": SiteStore.translate("ACCOUNT_ALREADY_EXIST"),
            "name": SiteStore.translate("INVALID_NAME"),
            "short": SiteStore.translate("PASSWORD_SHORT"),
            "common": SiteStore.translate("PASSWORD_COMMON"),
            "match": SiteStore.translate("PASSWORD_NOT_MATCH"),
            "email": SiteStore.translate("INVALID_EMAIL"),
            "token": SiteStore.translate("INVALID_TOKEN"),
            "error": SiteStore.translate("ERROR_REGISTRATION"),
            "access": SiteStore.translate("ERROR_ACCESS")
        };

        const submitHandler = (event) => {
            event.preventDefault();
            let errorMessageDiv: any = document.getElementById("register-error");
            let registerObj = {
                "org_name": event.target.organization.value,
                "username": event.target.user.value,
                "password": event.target.pw.value,
                "confirm-password": event.target["confirm-pw"].value,
                "project-type": event.target["project-type"].value
            }
            // Calling registerUser function in sitestore
            SiteStore.registerUser(registerObj, res => {
                if (res != errorMessages.success) {
                    // If error display above cutomized error message
                    errorStr = errorMessages[res];
                    if (errorStr) {
                        errorMessageDiv.textContent = errorStr;
                        errorMessageDiv.className = "incorrect-register-shown";
                    }
                } else {
                    // Hide error message div through CSS and fire success message popup and reload the page.
                    errorMessageDiv.className = "incorrect-register-hidden";
                    SiteStore.swalInputPopup(
                        SiteStore.translate("TEACHER_ADDED_SUCCESS"),
                        '',
                        SiteConstants.swalIcons.success,
                        `${SiteStore.translate("USERNAME")} ${event.target.user.value} <br> ${SiteStore.translate("PASSWORD")}: ${event.target.pw.value}`,
                        false,
                        SiteStore.translate("OK"),
                        "",
                        () => {
                            window.location.reload();
                        }, "");
                }
            });
        }

        // Getting user info to prefill organization name
        let userData = SiteStore.getDataUser();

        return (
            <div className="main-area">
                <div id="register-framing">
                    <div id="register-content">
                        <h1 className="registerPageHead m-0">{SiteStore.translate("CREATE_TEACHER")}</h1>
                        <form className="pure-form pure-form-aligned" onSubmit={submitHandler}>
                            <fieldset>
                                <div className="pure-control-group">
                                    <label for="organization">{SiteStore.translate("ORGANIZATION")}</label>
                                    <input className="pure-input-1-2 textentry" id="organization" type="text" placeholder={SiteStore.translate("ORGANIZATION")} name="organization" value={userData ? userData.organization : ''} readonly />
                                </div>

                                <div className="pure-control-group">
                                    <label for="user">{SiteStore.translate("ACCOUNT_NAME")}</label>
                                    <input className="pure-input-1-2 textentry" id="user" type="text" placeholder={SiteStore.translate("ACCOUNT_NAME")} name="username" />
                                </div>

                                <div className="pure-control-group">
                                    <label for="pw">{SiteStore.translate("PASSWORD")}</label>
                                    <input className="pure-input-1-2 textentry" id="pw" type="password" placeholder={SiteStore.translate("PASSWORD")} name="password" />
                                </div>
                                <div className="pure-control-group">
                                    <label for="confirmPw">{SiteStore.translate("CONFIRM_PASSWORD")}</label>
                                    <input className="pure-input-1-2 textentry" id="confirm-pw" type="password" placeholder={SiteStore.translate("CONFIRM_PASSWORD")} name="confirm-password" />
                                </div>
                                <div className="pure-control-group">
                                    <label for="project-type">{SiteStore.translate("PROJECT_TYPE")}</label>
                                    <select className="pure-input-1-2 textentry" id="project-type" name="project-type">
                                        {projectTypes.map(name => (<option value={name}>{name}</option>))}
                                    </select>
                                </div>
                                <div className="centered" >
                                    <button type="submit" className="pure-button pure-button-secondary m-t-20p">{SiteStore.translate("CREATE_TEACHER")}</button>
                                </div>

                            </fieldset>
                            <div id="register-error" class="incorrect-register-hidden">{SiteStore.translate("FAILED_TO_REGISTER")}</div>
                        </form>
                    </div>
                </div>
            </div>
        );
    }

    // render tools screen for students
    private renderStudentTools() {
        return (
            <ToolScreen classInfo={{
                project_id: 0,
                teacher_class_id: 0
            }} />
        );
    }


    private renderClassRoster(classId) {
        return (
            <div className="main-area">
                <div className="section-container">
                    <div className="section">
                        <h2>{SiteStore.translate("CLASS")}: {classId}</h2>
                    </div>
                    <div className="section">

                    </div>
                </div>
            </div>
        );
    }

    public renderErrorMsg(message) {
        setTimeout(() => {
            this.setState({ errMsg: SiteStore.translate(message) });
        }, 1000);
        return (
            <div class="main-area">
                <div class="section-container">
                    <div class="section">
                        <h2>{this.state.errMsg}</h2>
                    </div>
                </div>
            </div>
        );
    }
}

export default Dashboard;
