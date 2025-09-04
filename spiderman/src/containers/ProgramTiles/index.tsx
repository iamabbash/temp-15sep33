import BaseComponent from "../../components/BaseComponent";
import SiteStore from "../../models/SiteStore";
import SiteModel from "../../models/SiteModel";
import ClassTile from "../../components/ClassTile";
import ProgramTile from "../../components/ProgramTile";
import NewProgramModal from "../../components/NewProgramModal";
import SiteConstants from "../../models/SiteConstants";
import { InputSwitch } from 'primereact/inputswitch';
import { h, Fragment } from "preact";


export class ProgramTiles extends BaseComponent {
    constructor() {
        super();

        function pullState() {
            return {
                "tab": SiteModel.state.tab,
                "programs": SiteStore.getDataPrograms(),
                "classes": SiteStore.getDataClasses(),
                "expiredClasses": SiteStore.getExpireClasses(),
                "activeClasses": SiteStore.getActiveClasses(),
                "trashcan": SiteStore.getDataTrashcan(),
                "dialogOpen": false,
                "showExpiredClasses": false
            };
        }

        this.state = pullState();
        SiteModel.listen(this, SiteConstants.SiteEvents.updatedPrograms, () => this.setState(pullState));
        SiteModel.listen(this, SiteConstants.SiteEvents.updatedClasses, () => this.setState(pullState));
        SiteModel.listen(this, SiteConstants.SiteEvents.updatedTrashcan, () => this.setState(pullState));
        this.toggleClassView = this.toggleClassView.bind(this);
        this.newProgram = this.newProgram.bind(this);
        this.newProgramOK = this.newProgramOK.bind(this);
    }

    toggleClassView = (e) => {
        this.setState({ showExpiredClasses: e.value });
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

    public render(props: any) {
        let programs = this.state.programs;
        let classes = this.state.classes;
        const decodedHash: string = decodeURIComponent(window.location.hash);

        let openable = true;
        let deleteable = true;
        let renameable = true;
        let restoreable = false;
        let extraCommands = true;
        let addClasses = false;
        let addPrograms = true;

        if (props.source === SiteConstants.SiteTabs.trashcan) {
            // SiteStore.getDataTrashcan()
            programs = this.state.trashcan;

            openable = false;
            deleteable = false;
            renameable = false;
            restoreable = true;
            extraCommands = false;
            classes = [];
        }
        if (props.source === SiteConstants.SiteTabs.classes) {
            classes = this.state.classes;
            openable = true;
            deleteable = true;
            renameable = true;
            restoreable = false;
            addClasses = true;
            addPrograms = false;
        }

        if (addPrograms) {
            programs.sort((a, b) => (a.name > b.name) ? 1 : -1);
        }
        if (addClasses) {
            classes.sort((a, b) => (a.name > b.name) ? 1 : -1);
            let index = 0;
            classes.forEach((elem) => {
                elem.creation_date = index;
                index += 1;
            });
        }

        let displayedClasses = this.state.showExpiredClasses ? this.state.expiredClasses : this.state.activeClasses;
        let dialog;
        if (this.state.dialogOpen) {
            dialog = <NewProgramModal teacher={SiteStore.checkFunction(SiteConstants.functions.view_manage_classes)} action={this.newProgramOK} />;
        }
        return (
            <Fragment>
                {dialog}
                <div className="class-container">
                    {decodedHash === '#' + SiteConstants.SiteTabs.classes ? (
                        <Fragment>
                            <div className="class-table-header">
                                <div className="header-left">
                                    <h3 className="font-black">{SiteStore.translate("CLASSES")}</h3>
                                </div>
                                <div className="header-right">
                                    <div className="expired-classes-container">
                                        <InputSwitch
                                            checked={this.state.showExpiredClasses}
                                            onChange={this.toggleClassView}
                                        />
                                        <span>Show Expired Classes</span>
                                    </div>
                                    {!this.state.showExpiredClasses && (
                                        <button className="createBtn" onClick={this.createNewClass}>
                                            {SiteStore.translate("NEW_CLASS")}
                                            <img src="/res/icons/50/add_general.svg" alt="Add Program" />
                                        </button>
                                    )}
                                </div>
                            </div>
                            <hr className="separator-horizontal" />
                        </Fragment>
                    ) : decodedHash === '#' + SiteConstants.SiteTabs.programs ? (
                        <Fragment>
                            <div className="class-table-header">
                                <div className="header-left">
                                    <h3 className="font-black">{SiteStore.translate("PROGRAMS")}</h3>
                                </div>
                                <div className="header-right">
                                    <button className="createBtn" onClick={this.newProgram}>
                                        {SiteStore.translate("NEW_PROGRAM")}
                                        <img src="/res/icons/50/add_general.svg" alt="Add Program" />
                                    </button>
                                    <button className="createBtn" onClick={SiteStore.archivePrograms}>
                                        {SiteStore.translate("DOWNLOAD_PROGRAMS")}
                                        <img width={32} src="/res/icons/50/download.svg" alt="Download" />
                                    </button>
                                </div>
                            </div>
                            <hr className="separator-horizontal" />
                        </Fragment>
                    ) : decodedHash === '#' + SiteConstants.SiteTabs.trashcan ? (
                        <Fragment>
                            <div className="class-table-header">
                                <div className="header-left">
                                    <h3 className="font-black">{SiteStore.translate("TRASHCAN")}</h3>
                                </div>
                            </div>
                            <hr className="separator-horizontal" />
                        </Fragment>
                    ) : null}
                    <div className="tile-binder">
                        {addPrograms && programs.length === 0 && (
                            <div className="no-content-message">
                                {SiteStore.translate("NO_PROGRAMS_AVAILABLE")}
                            </div>
                        )}
                        {addPrograms && programs.map((program: any) =>
                            <ProgramTile
                                name={program.name}
                                icon={program.icon}
                                project_name={program.project_type}
                                key={program._id}
                                id={program._id}
                                openable={openable}
                                deleteable={deleteable}
                                renameable={renameable}
                                restoreable={restoreable}
                                extraCommands={extraCommands}
                                readOnly={program.readOnly}
                                userId={program.user_id} // userId will support impersonation
                                language={program.language}
                            />
                        )}
                        {addClasses && displayedClasses.length === 0 && (
                            <div className="no-content-message">
                                {SiteStore.translate("NO_CLASSES_AVAILABLE")}
                            </div>
                        )}
                        {addClasses && displayedClasses.map((program: any) => {
                            let isClassExpired = this.state.expiredClasses.some(expiredClass => expiredClass.teacher_class_id === program.teacher_class_id);
                            return (
                                <ClassTile
                                    name={program.name}
                                    key={program.teacher_class_id}
                                    id={program.teacher_class_id}
                                    project_name={program.project_name}
                                    project_toolbox={program.project_toolbox}
                                    openable={openable}
                                    deleteable={false}
                                    renameable={!isClassExpired}
                                    restoreable={restoreable}
                                    fromCurriculum={props.fromCurriculum}
                                    projectIconName={program.projectIconName}
                                />
                            );
                        })}
                    </div>
                </div>
            </Fragment>
        );
    }
}

export default ProgramTiles;
