import { Fragment, h } from "preact";
import { ProgressSpinner } from 'primereact/progressspinner';
import { Skeleton } from 'primereact/skeleton';
import SiteConstants from "../../models/SiteConstants";
import SiteModel from "../../models/SiteModel";
import SiteStore from "../../models/SiteStore";
import BaseComponent from "../BaseComponent";
import CurriculumFolders from "../Curriculum/CurriculumFolders";
import ModuleList from "../Curriculum/ModuleList";
import SideBar from "../SideBar";
import TopBar from "../TopBar";

export class CurriculumPage extends BaseComponent
{


    constructor()
    {
        super();
        this.state = {
            downloadingFiles: {},
            isLoading: true,
            isNewCurriculum: false
        };
    }

    componentDidMount()
    {
        this.fetchCurriculumDetails();
    }

    fetchCurriculumDetails()
    {
        SiteStore.getCurriculumDetails(this.props.classInfo.teacher_class_id, (data) =>
        {
            let pathToCurr = data.name + "\\" + data.grades + "\\" + data.version;
            if (data.mods) {
                this.setState({
                    isLoading: false,
                    isNewCurriculum: true,
                });
            }
            else {
                this.setState({
                    isLoading: false,
                    isNewCurriculum: false,
                });
            }
        });
    }

    // download folder zip handle
    handleDownloadFolderClick = (e, item, action) =>
    {
        e.stopPropagation();
        const classId = this.props.classInfo.teacher_class_id;

        this.setState(prevState => ({
            downloadingFiles: { ...prevState.downloadingFiles, [item.id]: true }
        }));

        // Pass both action and name dynamically
        SiteStore.getDownloadFolderUrl(item.id, item.name, classId, action, (downloadLink) =>
        {
            SiteStore.downloadFile(downloadLink, item.name);
            this.setState(prevState => ({
                downloadingFiles: { ...prevState.downloadingFiles, [item.id]: false }
            }));
        });
    };

    renderHeader(props)
    {
        return (
            <div className="tools-heading">
                <div className="header-left">
                    <h3 className="text-left m-b-10p">{SiteStore.translate("CLASS")} - {props.classInfo.name}</h3>
                    <span className="grey">Project Type - {props.classInfo.project_name}</span>
                </div>
                <div className="header-right">

                    {props.classInfo.curriculumId &&
                        <button className="createBtn"
                            onClick={
                                e => this.handleDownloadFolderClick(e,
                                    {
                                        id: props.classInfo.curriculumId,
                                        name: props.classInfo.name + "_Curriculum"
                                    }, SiteConstants.curriculumActions.downloadCurriculum)}
                            style={{
                                minWidth: '120px',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center'
                            }}>
                            {this.state.downloadingFiles[props.classInfo.curriculumId] ?
                                <ProgressSpinner style={{ width: '24px', height: '24px' }} /> :
                                <Fragment>
                                    Download All
                                    <img src="/res/icons/50/download.svg" alt="Download All" className="m-l-10p" />
                                </Fragment>
                            }
                        </button>
                    }
                </div>
            </div>
        )
    }

    renderCurriculum(props)
    {
        return (
            this.state.isLoading ?
                (this.renderCurriculumSkeleton(props)) :
                (this.renderCurriculumActual(props))
        )
    }

    renderCurriculumActual(props)
    {
        return (
            this.state.isNewCurriculum ?
                (<ModuleList class_id={props.classInfo.teacher_class_id} separator="module-separator" folder_id={props.classInfo.curriculumId}></ModuleList>) :
                (<CurriculumFolders classInfo={props.classInfo}></CurriculumFolders>)
        )
    }


    renderCurriculumSkeleton(props)
    {

        return (
            <div style="padding:20px;">
                <Skeleton shape="rectangle" width="100%" height="500px" />
            </div>
        );
    }


    render(props)
    {
        return (
            <div>
                <TopBar selectedMenuItem={SiteModel.pageNames.curriculum} />
                <SideBar selectedMenuItem={SiteModel.pageNames.curriculum} classId={props.classInfo.teacher_class_id} />
                <div class="main-area">
                    <div class="tool-container">

                        {this.renderHeader(props)}
                        <hr className="separator-horizontal" />

                        {this.renderCurriculum(props)}
                    </div>
                </div>
            </div>
        );
    }
}

export default CurriculumPage;
