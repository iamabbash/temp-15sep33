import BaseComponent from "../BaseComponent";
import SiteModel from "../../models/SiteModel";
import Dashboard from "../Dashboard";
import UserProfile from "../UserProfile";
import TopBar from "../TopBar";
import DropdownMenu from "../DropdownMenu";
import SiteConstants from "../../models/SiteConstants";
import SiteStore from "../../models/SiteStore";
import { ToastProvider } from "../ToastContext";
import { h } from "preact";

export default class WebApp extends BaseComponent {
    constructor() {
        super();
        SiteModel.state.tab = document.location.hash.split("#")[1] || SiteModel.state.tab;

        function pullState() {
            return { "page": SiteModel.state.page };
        }

        this.state = pullState();
        SiteModel.listen(this, SiteModel.EvtPageNavigation, () => this.setState(pullState));
        SiteStore.initialFetch();
    }

    public render(props: any) {
        let mainArea = (<div>lost page</div>);
        if (this.state.page === SiteConstants.SitePages.dashboard) {
            mainArea = <Dashboard />
        } else if (this.state.page === SiteConstants.SitePages.profile) {
            mainArea = <UserProfile />
        }

        return (
            <ToastProvider>
                <div>
                    <TopBar />
                    {mainArea}
                    <DropdownMenu />
                </div>
            </ToastProvider>
        );
    }
}