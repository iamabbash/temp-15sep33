import BaseComponent from "../BaseComponent";
import SiteModel from "../../models/SiteModel";
import SiteStore from "../../models/SiteStore";
import SiteConstants from "../../models/SiteConstants";
import {h} from "preact";

export class ClassroomManagement extends BaseComponent {
    constructor() {
        super();

        function pullState() {
            return {
                "tab": SiteModel.state.tab,
                "userdata": SiteStore.getDataUser()
            };
        }

        this.state = pullState();
        SiteModel.listen(this, SiteModel.EvtTabNavigation, () => this.setState(pullState));
        SiteModel.listen(this, SiteConstants.SiteEvents.updatedUserInfo, () => this.setState(pullState));
    }

    public returnToDashboard() {
        SiteModel.doChangePage(SiteConstants.SitePages.dashboard);
    }

    public render( props: any) {

        return (<div class="main-area">
            <div class="section-container">
                <div class="section">
                    <h2>{SiteStore.translate("CLASSROOMS")}</h2>
                </div>
                <div class="section info-form">
                    <p class="info-field info-label">{SiteStore.translate("ORGANIZATION")}</p>
                    <p class="info-field">{this.state.userdata.organization}</p>
                    <p class="info-field info-label">{SiteStore.translate("ACCOUNT")}</p>
                    <p class="info-field">{this.state.userdata.name}</p>
                    {/*
                    <p class="info-field info-label">email</p>
                    <p class="info-field">{this.state.userdata.email}</p>
                    */}
                    <br/>
                </div>
            </div>
        </div>);
    }
}

export default ClassroomManagement;