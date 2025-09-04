import BaseComponent from "../BaseComponent";
import SiteModel from "../../models/SiteModel";
import UserInfoTab from "../UserInfoTab";
import ClassroomManagement from "../ClassroomManagement";
import MissingTab from "../MissingTab";
import {h} from "preact";


export class UserProfile extends BaseComponent {
    constructor() {
        super();

        function pullState() {
            return {
                "tab": SiteModel.state.tab
            };
        }

        this.state = pullState();
        SiteModel.listen(this, SiteModel.EvtTabNavigation, () => this.setState(pullState));
    }

    public render( props: any) {
        if (this.state.tab === SiteModel.TabUserInfo) {
            return <UserInfoTab/>
        } else if (this.state.tab === SiteModel.TabManagement) {
            return <ClassroomManagement />
        }

        return <MissingTab/>
    }
}

export default UserProfile;