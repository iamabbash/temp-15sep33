import SiteConstants from './SiteConstants';
import SiteStore from './SiteStore';

class _SiteModel {
    public EvtDropdownChange = "EvtDropdownChange";
    public EvtPageNavigation = "EvtPageNavigation";
    public EvtTabNavigation = "EvtTabNavigation";

    public TabUserInfo = "TabUserInfo";
    public TabManagement = "TabManagement";

    public DefaultTabs: any = {
        "PageDashboard": "TabPrograms",
        "PageProfile": "TabUserInfo"
    };

    // Contains the default paths for various pages in the application
    public DefaultPagePaths: any = {
        tinkrWork: "https://tinkrworks.com/",
        signIn: "/signin",
        useCode: "/code",
        home: "/dashboard",
        programs: "/dashboard#Programs",
        classes: "/dashboard#Classes",
        admin: "/admin",
        licenseAdmin: "/admin/all-license",
        settings: "/admin/project-settings",
        curriculum: "/curriculum",
        onlineHelp: "/online-help",
        gettingStarted: "/getting-started",
        supportTicket: "/support-tickets",
        students: "students",
        trashcan: "/dashboard#Trashcan",
        classDetails: "/details",
        toolsPage: "/dashboard#Tools"
    };

    // Class durations
    public timeoutOptions = [
        { label: '30 minutes', value: 0.5 },
        { label: '1 hour', value: 1 },
        { label: '1 hour 30 minutes', value: 1.5 },
        { label: '2 hours', value: 2 },
        { label: '2 hours 30 minutes', value: 2.5 },
        { label: '3 hours', value: 3 },
        { label: '4 hours', value: 4 },
        { label: '5 hours', value: 5 },
        { label: '6 hours', value: 6 },
        { label: '9 hours', value: 9 },
        { label: '12 hours', value: 12 },
        { label: '1 day', value: 24 },
        { label: '2 days', value: 48 },
        { label: '3 days', value: 72 },
        { label: '5 days', value: 120 },
        { label: '10 days', value: 240 }
    ];

    // Page Names
    public pageNames: any = {
        home: "Home",
        classHome: "Classes",
        classDetails: "Class-Details",
        students: "Students",
        curriculum: "Curriculum",
        onlineHelp: "Online-Help",
        gettingStarted: "Getting-Started",
        supportTicket: "Support-Ticket",
        programs: "Programs",
        trashcan: "Trashcan",
        classInfo: "Class-Info",
        createClass: "Create-Class",
        profile: "Profile",
        toolScreen: "Tools"
    }

    // Redirects the browser to the specified path
    public navigateTo(path: string) {
        window.location.href = path;
    }

    public gotoGettingStarted = () => {
        const baseURL = SiteStore.getBaseURL();
        const fullPath = window.location.origin + baseURL + SiteModel.DefaultPagePaths.gettingStarted;
        this.navigateTo(fullPath);
    }

    public gotoOnlineHelp = () => {
        const baseURL = SiteStore.getBaseURL();
        const fullPath = window.location.origin + baseURL + SiteModel.DefaultPagePaths.onlineHelp;
        this.navigateTo(fullPath);
    }

    public goToSupportTicket = () => {
        const baseURL = SiteStore.getBaseURL();
        const fullPath = window.location.origin + baseURL + SiteModel.DefaultPagePaths.supportTicket;
        this.navigateTo(fullPath);
    }

    // go to tools pagefor students
    public goToToolsPage = () => {
        this.navigateTo(SiteStore.getBaseURL() + this.DefaultPagePaths.toolsPage);
        window.location.reload();
    }

    // Move below to sitemodel
    public goToReports = () => {
        SiteStore.openSwalOkPopup(SiteStore.translate("COMING_SOON"), "info");
    }

    public state: any = {
        dropdown: null,
        page: SiteConstants.SitePages.dashboard,
        tab: SiteConstants.SiteTabs.home,
        classId: null
    };

    public doChangePage(page: string) {
        this.state.page = page;
        this.state.tab = this.DefaultTabs[page];

        this.fire(this.EvtPageNavigation);
        this.fire(this.EvtTabNavigation);
    }

    public doChangeTab(tab: string) {
        const path = window.location.href;

        if (tab === SiteConstants.SiteTabs.programs) {
            let url = window.location.origin;
            if (SiteStore.impersonateCode) {
                if (path.includes('profile')) {
                    url += window.location.pathname.replace('/profile', '/dashboard');
                } else if (path.includes('online-help')) {
                    url += window.location.pathname.replace('/online-help', '/dashboard');
                } else if (path.includes('getting-started')) {
                    url += window.location.pathname.replace('/getting-started', '/dashboard');
                } else {
                    url += window.location.pathname;
                }
            }
            window.location.href = url + '#' + tab;
            this.doChangePage(SiteConstants.SitePages.dashboard);
            return;
        }

        if (path.includes('class')) {
            tab = SiteConstants.SitePages.classes;
        }

        let url = window.location.origin;
        if (SiteStore.impersonateCode) {
            if (path.includes('profile')) {
                url += window.location.pathname.replace('/profile', '/dashboard');
            } else if (path.includes('online-help')) {
                url += window.location.pathname.replace('/online-help', '/dashboard');
            } else if (path.includes('getting-started')) {
                url += window.location.pathname.replace('/getting-started', '/dashboard');
            }
            else {
                url += window.location.pathname;
            }
        }
        window.location.href = url + '#' + tab;

        if (tab === SiteConstants.SiteTabs.dashboard) {
            this.doChangePage(SiteConstants.SitePages.dashboard);
        } else {
            this.state.tab = tab;
            this.fire(this.EvtTabNavigation);
        }
    }

    public doOpenDropdown(menu: string) {
        this.state.dropdown = menu;
        this.fire(this.EvtDropdownChange);
    }

    public doCloseDropdown() {
        this.state.dropdown = null;
        this.fire(this.EvtDropdownChange);
    }

    private handlers: { [key: string]: { "owner": any, "handler": Function }[] } = {};

    // remove all of the handlers owned by this object
    public removeListeners(owner: any) {
        if (owner) {
            for (let key in this.handlers) {
                if (this.handlers.hasOwnProperty(key) && Array.isArray(this.handlers[key])) {
                    let handlers = this.handlers[key];
                    let idx = 0;
                    while (idx < handlers.length) {
                        if (handlers[idx].owner === owner) {
                            handlers.splice(idx, 1);
                        } else {
                            idx++;
                        }
                    }
                }
            }
        }
    }

    // add an event handler with the specified owner
    public listen(owner: any, eventName: string, handler: Function) {
        let key = 'e_' + eventName;
        let handlers: any[] = this.handlers[key] || [];

        // remove any event handlers for this event from this owner
        if (owner) {
            let idx = 0;
            while (idx < handlers.length) {
                if (handlers[idx].owner && handlers[idx].owner === owner) {
                    handlers.splice(idx, 1);
                } else {
                    idx++;
                }
            }
        }

        // add the function to the event handlers for this event
        handlers.push({
            "owner": owner,
            "handler": handler
        });

        // save event handlers
        this.handlers[key] = handlers;
    }

    // trigger events on all of the handlers
    public fire(eventName: string, optionalData?: any) {
        let key = 'e_' + eventName;
        let handlers = this.handlers[key] || [];

        for (let idx in handlers) {
            handlers[idx].handler(optionalData);
        }
    }
}

let SiteModel = new _SiteModel();

export default SiteModel;
