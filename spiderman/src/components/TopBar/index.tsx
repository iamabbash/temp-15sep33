import { Component, h } from "preact";
import { Sidebar } from 'primereact/sidebar';
import { Toast } from 'primereact/toast';
import SiteConstants from "../../models/SiteConstants";
import SiteModel from "../../models/SiteModel";
import SiteStore from "../../models/SiteStore";

interface TopBarProps {
    selectedMenuItem?: string;
    displayMenu?: boolean;
    backOnly?: boolean
}

interface TopBarState {
    user: any;
    page: any;
    tab: any;
    menuItems: any[];
    selectedMenuUrl: string;
    isStudentView: boolean;
    hasViewAdmin: boolean;
    hasTeacherAccess: boolean;
    canCreateticket: boolean;
    sidebarVisible: boolean;
    isTinkRcodeDialogVisible?: boolean;
    tinkRcodeOptions?: any;
    hasAdminAccess?: boolean;
}

export class TopBar extends Component<TopBarProps, TopBarState> {
    private toast: Toast | null = null;
    constructor(props: TopBarProps) {
        super(props);

        function pullState() {
            const pathName = window.location.pathname;
            const hashName = window.location.hash;
            return {
                "user": SiteStore.getDataUser(),
                "page": SiteModel.state.page,
                "tab": SiteModel.state.tab,
                "menuItems": [],
                "selectedMenuUrl": pathName,
                "isStudentView": SiteStore.checkFunction(SiteConstants.functions.student_class_info),
                "hasViewAdmin": SiteStore.checkFunction(SiteConstants.functions.view_admin_panel) || SiteStore.checkFunction(SiteConstants.functions.view_admin_panel_for_own_organization),
                "hasTeacherAccess": SiteStore.checkFunction(SiteConstants.functions.view_manage_classes),
                "canCreateticket": SiteStore.checkFunction(SiteConstants.functions.can_create_support_ticket),
                "sidebarVisible": false
            };
        }

        // clear previous user data for DEV/QA
        const path = window.location.href.split('/');
        if (path[3] === '') {
            SiteStore.removeLocalStorages();
        }

        this.state = pullState();
        SiteModel.listen(this, SiteModel.EvtPageNavigation, () => this.setState(pullState));
        SiteModel.listen(this, SiteModel.EvtTabNavigation, () => this.setState(pullState));
        SiteModel.listen(this, SiteConstants.SiteEvents.updatedUserInfo, () => this.setState(pullState));
        this.handleCurriculumClick = this.handleCurriculumClick.bind(this);
        this.handleStudentClick = this.handleStudentClick.bind(this);
        this.handleNoAccessPopup = this.handleNoAccessPopup.bind(this);
        // this.handleTinkRcodeClick = this.handleTinkRcodeClick.bind(this);
    }

    showToast(summary: string, detail: string, severity: 'success' | 'info' | 'warn' | 'error' = 'info') {
        if (this.toast) {
            this.toast.show({ severity, summary, detail, life: 3000 });
        } else {
            console.error("Toast reference is null.");
        }
    }

    public clickMenuItem(tab: string) {
        if (tab == SiteConstants.SiteTabs.admin) {
            SiteModel.navigateTo(SiteModel.DefaultPagePaths.admin);
        } else {
            SiteModel.doChangeTab(tab);
        }
    }

    public toggleSidebar = () => {
        this.setState({ sidebarVisible: !this.state.sidebarVisible });
    }

    public clickBackButton() {
        history.back();
    }

    public logoClicked() {
        const path = window.location.href.split('/');
        const newPath = path[0] + "//" + path[2] + SiteStore.getBaseURL() + "/dashboard";
        SiteModel.navigateTo(newPath);
    }

    handleCurriculumClick = () => {
        const newPath = window.location.pathname.replace('/students', '/curriculum');
        SiteModel.navigateTo(newPath);
    };

    handleStudentClick = () => {
        const newPath = window.location.pathname.replace('/curriculum', '/students');
        SiteModel.navigateTo(newPath);
    };

    handleNoAccessPopup() {
        this.showToast("Info", SiteStore.translate("NO_CREATE_SUPPORT_ACCESS"), "info");
    }

    // public handleTinkRcodeClick = async () => {
    //     if (this.state.hasTeacherAccess) {
    //         // handle urls for teacher
    //         const resp: any = await SiteStore.getTeacherUrls();

    //         if (resp.error) {
    //             this.showToast("Error", SiteStore.translate("ERROR_FINDING_URLS"), "error");
    //         } else if (resp.data.length == 0) {
    //             this.showToast("Error", SiteStore.translate("NO_ACTIVE_LICENSES"), "error");
    //         } else if (resp.data.length == 1 && resp.data[0].prog_language == SiteConstants.progLangs.NO_TC) {
    //             this.showToast("Info", SiteStore.translate("PROGRAMMING_NOT_REQUIRED"), "info");
    //         } else {
    //             this.goToTinkRcode_V1();
    //         }
    //     } else {
    //         this.goToTinkRcode_V1();
    //     }
    // };

    public goToTinkRcode_V1 = () => {
        if (SiteStore.impersonateCode) {
            SiteModel.navigateTo(`${window.location.origin}/${SiteStore.impersonateCode}/dashboard#Programs`);
            window.location.reload();
        } else {
            SiteModel.doChangeTab(SiteConstants.SiteTabs.programs);
        }
    }

    public renderSidebarMenuContent() {
        const currentPath = window.location.pathname;
        const isAdminPage = currentPath.includes('/admin/');
        const isUserLoggedIn = this.state.user;
        const selectedMenuItem = this.props.selectedMenuItem || '';

        const isHomePage = [SiteModel.pageNames.home].includes(selectedMenuItem);
        const isClassPage = [SiteModel.pageNames.classHome, SiteModel.pageNames.classDetails, SiteModel.pageNames.students, SiteModel.pageNames.curriculum].includes(selectedMenuItem);
        const isSupportPage = [SiteModel.pageNames.gettingStarted, SiteModel.pageNames.onlineHelp, SiteModel.pageNames.supportTicket].includes(selectedMenuItem);
        const isTinkrcodePage = [SiteModel.pageNames.programs, SiteModel.pageNames.trashcan].includes(selectedMenuItem);
        const isClassInfoPage = [SiteModel.pageNames.classInfo].includes(selectedMenuItem);
        const isCreateClassPage = [SiteModel.pageNames.createClass].includes(selectedMenuItem)
        const isProfilePage = [SiteModel.pageNames.profile].includes(selectedMenuItem);
        const isToolsPage = [SiteModel.pageNames.toolScreen].includes(selectedMenuItem);

        const userData = SiteStore.getDataUser();
        const isToolsAvailable = userData ? userData.isToolsAvailable : false;

        let disableTinkRcodeButton = this.state.isStudentView && SiteStore.getProgLang() === SiteConstants.progLangs.NO_TC;
        let sideMenuContent: any;

        if (!isUserLoggedIn) {
            sideMenuContent = (
                <div className="topmenu-login">
                    <div onClick={() => SiteModel.navigateTo(SiteModel.DefaultPagePaths.tinkrWork)} className={"anchor-tags"}>{SiteStore.translate("TINKRWORKS")}</div>
                    <div onClick={() => SiteModel.navigateTo(SiteModel.DefaultPagePaths.signIn)} className={this.state.selectedMenuUrl === "/signin" ? "anchor-tags selected" : "anchor-tags"}>{SiteStore.translate("SIGN IN")}</div>
                    <div onClick={() => SiteModel.navigateTo(SiteModel.DefaultPagePaths.useCode)} className={this.state.selectedMenuUrl === "/code" ? "anchor-tags selected" : "anchor-tags"}>{SiteStore.translate("USE A CODE")}</div>
                </div>
            );
        }
        else if (isCreateClassPage || isProfilePage) {
            sideMenuContent = (
                <div className="sidebar-menu">
                    <div onClick={this.clickBackButton}>{SiteStore.translate("BACK")}</div>
                    <div onClick={SiteStore.doSignOut}>SIGN OUT</div>
                </div>
            );
        } else if (this.state.isStudentView) {
            sideMenuContent = (
                <div className="sidebar-menu">
                    <div className={isHomePage ? "selected" : ""} onClick={this.logoClicked}>{SiteStore.translate("HOME")}</div>

                    <div
                        className={isTinkrcodePage ? "selected" : ""}
                        onClick={!disableTinkRcodeButton ? this.goToTinkRcode_V1 : undefined}
                        style={disableTinkRcodeButton ? { pointerEvents: 'none', opacity: 0.5 } : {}}>
                        {SiteStore.translate("TINKRCODE_MENU")}
                    </div>

                    {isToolsAvailable && (
                        <div className={isToolsPage ? "selected" : ""} onClick={() => SiteModel.goToToolsPage()}>{SiteStore.translate("TOOLS_MENU")}</div>
                    )}

                    {SiteStore.checkFunction(SiteConstants.functions.student_class_info) &&
                        <div className={isClassInfoPage ? "selected" : ""}
                            onClick={() => SiteModel.doChangeTab(SiteConstants.SiteTabs.classInfo)}>{SiteStore.translate("CLASS_INFO_MENU")}</div>}

                    <div onClick={SiteStore.doSignOut}>SIGN OUT</div>
                </div>
            );
        }
        else if (isAdminPage && this.state.hasViewAdmin) {
            sideMenuContent = (
                <div className="sidebar-menu">
                    {isAdminPage && (
                        <div onClick={this.clickBackButton}>{SiteStore.translate("BACK")}</div>
                    )}
                    {this.state.hasViewAdmin && SiteStore.checkFunction(SiteConstants.functions.view_all_license) && (
                        <div
                            onClick={() => SiteModel.navigateTo(SiteModel.DefaultPagePaths.licenseAdmin)}
                            className={this.state.selectedMenuUrl === '/admin/all-license' ? "selected" : ""}
                        >{SiteStore.translate("LICENSE_ADMIN")}</div>
                    )}
                    {this.state.hasViewAdmin && SiteStore.checkFunction(SiteConstants.functions.manage_role_types) && (
                        <div
                            onClick={() => SiteModel.navigateTo(SiteModel.DefaultPagePaths.settings)}
                            className={this.state.selectedMenuUrl === '/admin/project-settings' ? "selected" : ""}
                        >{SiteStore.translate("SETTINGS")}</div>
                    )}
                    {this.state.hasViewAdmin && (
                        <div
                            onClick={() => SiteModel.navigateTo(SiteModel.DefaultPagePaths.admin)}
                            className={this.state.selectedMenuUrl === '/admin/' ? "selected" : ""}
                        >{SiteStore.translate("ADMIN_HOME")}</div>
                    )}
                    <div onClick={SiteStore.doSignOut}>SIGN OUT</div>
                </div>
            );
        }
        else if (this.state.hasViewAdmin && !this.state.hasTeacherAccess) {
            sideMenuContent = (
                <div className="sidebar-menu">
                    <div className={isHomePage ? "selected" : ""} onClick={this.logoClicked}>{SiteStore.translate("HOME")}</div>
                    <div className={isSupportPage ? "selected" : ""} onClick={() => SiteModel.gotoGettingStarted()} >{SiteStore.translate("SUPPORT_MENU")}</div>
                    <div
                        onClick={() => SiteModel.navigateTo(SiteModel.DefaultPagePaths.admin)}
                        className={this.state.selectedMenuUrl === '/admin/' ? "selected" : ""}
                    >{SiteStore.translate("ADMIN_MENU")}</div>
                    <div onClick={SiteStore.doSignOut}>SIGN OUT</div>
                </div>
            );
        }
        else if (this.state.hasViewAdmin && this.state.hasTeacherAccess) {
            sideMenuContent = (
                <div className="sidebar-menu">
                    <div className={isHomePage ? "selected" : ""} onClick={this.logoClicked}>{SiteStore.translate("HOME")}</div>
                    <div className={isClassPage ? "selected" : ""} onClick={() => SiteModel.doChangeTab(SiteConstants.SiteTabs.classes)}>{SiteStore.translate("CLASSES_MENU")}</div>
                    <div className={isTinkrcodePage ? "selected" : ""} onClick={this.goToTinkRcode_V1}>{SiteStore.translate("TINKRCODE_MENU")}</div>
                    <div className={isSupportPage ? "selected" : ""} onClick={() => SiteModel.gotoGettingStarted()}>{SiteStore.translate("SUPPORT_MENU")}</div>
                    <div
                        onClick={() => SiteModel.navigateTo(SiteModel.DefaultPagePaths.admin)}
                        className={this.state.selectedMenuUrl === '/admin/' ? "selected" : ""}
                    >{SiteStore.translate("ADMIN_MENU")}</div>
                    <div onClick={SiteStore.doSignOut}>SIGN OUT</div>
                </div>
            );
        }
        else if (this.state.hasTeacherAccess) {
            sideMenuContent = (
                <div className="sidebar-menu">
                    <div className={isHomePage ? "selected" : ""} onClick={this.logoClicked}>{SiteStore.translate("HOME")}</div>
                    <div className={isClassPage ? "selected" : ""} onClick={() => SiteModel.doChangeTab(SiteConstants.SiteTabs.classes)}>{SiteStore.translate("CLASSES_MENU")}</div>
                    <div className={isTinkrcodePage ? "selected" : ""} onClick={this.goToTinkRcode_V1}>{SiteStore.translate("TINKRCODE_MENU")}</div>
                    <div className={isSupportPage ? "selected" : ""} onClick={() => SiteModel.gotoGettingStarted()}>{SiteStore.translate("SUPPORT_MENU")}</div>
                    <div onClick={SiteStore.doSignOut}>SIGN OUT</div>
                </div>
            );
        }

        return sideMenuContent;
    }

    public renderMenuItems() {
        const currentPath = window.location.pathname;
        const isAdminPage = currentPath.includes('/admin/');
        const isUserLoggedIn = this.state.user;
        const selectedMenuItem = this.props.selectedMenuItem || '';
        const isHomePage = ['Home'].includes(selectedMenuItem)
        const isClassPage = ['Classes', 'Class-Details', 'Students', 'Curriculum', 'Tools'].includes(selectedMenuItem);
        const isSupportPage = ['Getting-Started', 'Online-Help', 'Support-Ticket'].includes(selectedMenuItem);
        const isTinkrcodePage = ['Programs', 'Trashcan'].includes(selectedMenuItem);
        const isClassInfoPage = ['Class-Info'].includes(selectedMenuItem);
        const isCreateClassPage = ['Create-Class'].includes(selectedMenuItem)
        const isProfilePage = ['Profile'].includes(selectedMenuItem);
        const isToolsPage = ['Tools'].includes(selectedMenuItem);

        const userData = SiteStore.getDataUser();
        const isToolsAvailable = userData ? userData.isToolsAvailable : false;
        let disableTinkRcodeButton = this.state.isStudentView && SiteStore.getProgLang() === SiteConstants.progLangs.NO_TC;
        let topMenuContent: any;

        if (!isUserLoggedIn) {
            topMenuContent = (
                <div className="topmenu-login">
                    {/* <div onClick={() => SiteModel.navigateTo(SiteModel.DefaultPagePaths.tinkrWork)} className={"anchor-tags"}>{SiteStore.translate("BACK_TO_TINKRWORKS")}</div> */}
                    <div onClick={this.logoClicked} className="anchor-tags" >{SiteStore.translate("HOME")}</div>
                    {/* <div onClick={() => SiteModel.navigateTo(SiteModel.DefaultPagePaths.useCode)} className={this.state.selectedMenuUrl === "/code" ? "anchor-tags selected" : "anchor-tags"}>{SiteStore.translate("USE A CODE")}</div> */}
                </div>
            );
        }
        else if (isCreateClassPage || isProfilePage) {
            topMenuContent = (
                <div className="topmenu">
                    <div onClick={this.clickBackButton}>{SiteStore.translate("BACK")}</div>
                </div>
            );
        }
        else if (this.state.isStudentView) {
            topMenuContent = (
                <div className="topmenu">
                    <div className={isHomePage ? "selected" : ""} onClick={this.logoClicked}>{SiteStore.translate("HOME")}</div>

                    <div
                        className={isTinkrcodePage ? "selected" : ""}
                        onClick={!disableTinkRcodeButton ? this.goToTinkRcode_V1 : undefined}
                        style={disableTinkRcodeButton ? { pointerEvents: 'none', opacity: 0.5 } : {}}>
                        {SiteStore.translate("TINKRCODE_MENU")}
                    </div>

                    {isToolsAvailable && (
                        <div className={isToolsPage ? "selected" : ""} onClick={() => SiteModel.goToToolsPage()}>{SiteStore.translate("TOOLS_MENU")}</div>
                    )}

                    {SiteStore.checkFunction(SiteConstants.functions.student_class_info) &&
                        <div className={isClassInfoPage ? "selected" : ""}
                            onClick={() => SiteModel.doChangeTab(SiteConstants.SiteTabs.classInfo)}>{SiteStore.translate("CLASS_INFO_MENU")}</div>}

                </div>
            );
        }
        else if (isAdminPage && this.state.hasViewAdmin) {
            topMenuContent = (
                <div className="topmenu">
                    <div className="topmenu-content">
                        {isAdminPage && (
                            <div onClick={this.clickBackButton}>{SiteStore.translate("BACK")}</div>
                        )}
                        {this.state.hasViewAdmin && SiteStore.checkFunction(SiteConstants.functions.view_all_license) && (
                            <div
                                onClick={() => SiteModel.navigateTo(SiteModel.DefaultPagePaths.licenseAdmin)}
                                className={this.state.selectedMenuUrl === '/admin/all-license' ? "selected" : ""}
                            >{SiteStore.translate("LICENSE_ADMIN")}</div>
                        )}
                        {this.state.hasViewAdmin && SiteStore.checkFunction(SiteConstants.functions.manage_role_types) && (
                            <div
                                onClick={() => SiteModel.navigateTo(SiteModel.DefaultPagePaths.settings)}
                                className={this.state.selectedMenuUrl === '/admin/project-settings' ? "selected" : ""}
                            >{SiteStore.translate("SETTINGS")}</div>
                        )}
                        {this.state.hasViewAdmin && (
                            <div
                                onClick={() => SiteModel.navigateTo(SiteModel.DefaultPagePaths.admin)}
                                className={this.state.selectedMenuUrl === '/admin/' ? "selected" : ""}
                            >{SiteStore.translate("ADMIN_HOME")}</div>
                        )}
                    </div>
                </div>
            );
        }
        else if (this.state.hasViewAdmin && !this.state.hasTeacherAccess) {
            topMenuContent = (
                <div className="topmenu">
                    <div className={isHomePage ? "selected" : ""} onClick={this.logoClicked}>{SiteStore.translate("HOME")}</div>
                    <div className={isSupportPage ? "selected" : ""} onClick={() => SiteModel.gotoGettingStarted()} >{SiteStore.translate("SUPPORT_MENU")}</div>
                    <div
                        onClick={() => SiteModel.navigateTo(SiteModel.DefaultPagePaths.admin)}
                        className={this.state.selectedMenuUrl === '/admin/' ? "selected" : ""}
                    >{SiteStore.translate("ADMIN_MENU")}</div>
                </div>
            );
        }
        else if (this.state.hasViewAdmin && this.state.hasTeacherAccess) {
            topMenuContent = (
                <div className="topmenu">
                    <div className={isHomePage ? "selected" : ""} onClick={this.logoClicked}>{SiteStore.translate("HOME")}</div>
                    <div className={isClassPage ? "selected" : ""} onClick={() => SiteModel.doChangeTab(SiteConstants.SiteTabs.classes)}>{SiteStore.translate("CLASSES_MENU")}</div>
                    <div className={isTinkrcodePage ? "selected" : ""} onClick={this.goToTinkRcode_V1}>{SiteStore.translate("TINKRCODE_MENU")}</div>
                    <div className={isSupportPage ? "selected" : ""} onClick={() => SiteModel.gotoGettingStarted()}>{SiteStore.translate("SUPPORT_MENU")}</div>
                    <div
                        onClick={() => SiteModel.navigateTo(SiteModel.DefaultPagePaths.admin)}
                        className={this.state.selectedMenuUrl === '/admin/' ? "selected" : ""}
                    >{SiteStore.translate("ADMIN_MENU")}</div>
                </div>
            );
        }
        else if (this.state.hasTeacherAccess) {
            topMenuContent = (
                <div className="topmenu">
                    <div className={isHomePage ? "selected" : ""} onClick={this.logoClicked}>{SiteStore.translate("HOME")}</div>
                    <div className={isClassPage ? "selected" : ""} onClick={() => SiteModel.doChangeTab(SiteConstants.SiteTabs.classes)}>{SiteStore.translate("CLASSES_MENU")}</div>
                    <div className={isTinkrcodePage ? "selected" : ""} onClick={this.goToTinkRcode_V1}>{SiteStore.translate("TINKRCODE_MENU")}</div>
                    <div className={isSupportPage ? "selected" : ""} onClick={() => SiteModel.gotoGettingStarted()}>{SiteStore.translate("SUPPORT_MENU")}</div>
                </div>
            );
        }

        return topMenuContent;
    }

    public userClicked() {
        const path = window.location.href.split('/');
        const newPath = path[0] + "//" + path[2] + SiteStore.getBaseURL() + "/profile";
        SiteModel.navigateTo(newPath);
    }

    public render(props) {

        const profileSection = (
            <div className="sidebar-profile">
                <div className="profile-circle" onClick={this.userClicked}>
                    {this.state.user?.name?.[0].toUpperCase() || this.state.user?.user_name?.[0].toUpperCase()}
                </div>
                <div className="profile-name">
                    {this.state.user?.name || this.state.user?.user_name}
                </div>
                <hr />
            </div>
        );

        return (
            <div className="top-bar">
                <img src="/res/icons/32/menu_hamburger.svg" onClick={this.toggleSidebar} className="sidebar-toggle" />

                <Sidebar visible={this.state.sidebarVisible} position="right" onHide={this.toggleSidebar} className="sidebar">
                    {profileSection}
                    <div>
                        {this.renderSidebarMenuContent()}
                    </div>
                </Sidebar>

                <div className="site-img" onClick={this.logoClicked}>
                    <img height={50} width={200} src="/res/tinkr-logo.png" />
                </div>

                <div className={this.state.sidebarVisible ? 'hidden' : 'topmenu-content'}>
                    {this.renderMenuItems()}
                </div>
                <div className="user-handle" onClick={this.userClicked}>
                    <div className="first-letter">
                        {this.state.user?.name?.[0].toUpperCase() || this.state.user?.user_name?.[0].toUpperCase()}
                    </div>
                    <div className="comp-name">
                        {this.state.user?.name?.slice(1).toUpperCase() || this.state.user?.user_name?.slice(1).toUpperCase()}
                    </div>
                </div>
                <Toast ref={el => this.toast = el} />
            </div>
        );
    }
}

export default TopBar;
