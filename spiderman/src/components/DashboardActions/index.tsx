import BaseComponent from "../BaseComponent";
import SiteStore from "../../models/SiteStore";
import NewProgramModal from "../NewProgramModal";
import { h } from "preact";
import SiteConstants from "../../models/SiteConstants";


export class DashboardActions extends BaseComponent {
    private projectTypes: any = [];

    constructor() {
        super();
        this.state = { dialogOpen: false }
    }

    public createNewClass() {
        window.location.href = '/class/new';
    }

    public newProgram() {
        this.setState({ dialogOpen: true });
    }

    // Handles the confirmation for creating a new program and performs validation
    newProgramOK = (projectName: string, projectType: string) => {
        // If cancel clicked
        if (projectName == null) {
            this.setState({ dialogOpen: false });
        } else if (!SiteStore.isValidProjectName(projectName)) {
            // if program name not valid
            SiteStore.openSwalOkPopup(SiteStore.translate("INVALID_PROGRAM_NAME"), SiteConstants.swalIcons.error);
        } else if (!projectType && SiteStore.checkFunction(SiteConstants.functions.view_manage_classes)) {
            // if project type is not selected && user is teacher
            SiteStore.openSwalOkPopup(SiteStore.translate("INVALID_PROJECT_TYPE"), SiteConstants.swalIcons.error);
        } else {
            // create program
            this.setState({ dialogOpen: false });
            SiteStore.doCreateNew(projectName, projectType);
        }
    }

    public backupPrograms() {
        alert("Preparing download");
    }

    // MARK: Todo: Remove code if not being used
    public render(props: any) {
        if (props.classList == true) {
            return (
                <div>
                    {/* <div class="section">
                        {!props.showExpiredClasses &&
                            <h2>{SiteStore.translate("ACTIONS")}</h2>}
                    </div>
                    <div class="section">
                        <div class="control-binder">
                            {!props.showExpiredClasses && <ControlButton text={SiteStore.translate("NEW_CLASS")} action={this.createNewClass} img="/res/icons/32/uiplus-white.png" />}
                        </div>
                    </div> */}
                </div>
            );
        } else {
            let dialog;
            if (this.state.dialogOpen) {
                dialog = <NewProgramModal teacher={SiteStore.checkFunction(SiteConstants.functions.view_manage_classes)} projectTypes={this.projectTypes} action={this.newProgramOK} />;
            }
            return (
                <div>
                    {/* {dialog}
                    <div class="section">
                        <h2>{SiteStore.translate("ACTIONS")}</h2>
                    </div>
                    <div class="section">
                        <div class="control-binder">
                            <ControlButton text={SiteStore.translate("NEW_PROGRAM")} action={this.newProgram.bind(this)} img="/res/icons/32/uiplus-white.png" />
                            <span className="m-r-10p"></span>
                            <ControlLink text={SiteStore.translate("DOWNLOAD_PROGRAMS")} img="/res/icons/32/uidownload.png" />
                        </div>
                    </div> */}
                </div>
            );
        }
    }
}

export default DashboardActions;