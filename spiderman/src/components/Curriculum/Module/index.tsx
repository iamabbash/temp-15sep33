import { Component, h } from "preact";
import { Button } from "primereact/button";
import SiteStore from "../../../models/SiteStore";
import FileList from "../../FileList";
import { Tags } from "../Tags";
import { VideoBlock } from "../VideoBlock";

import SiteConstants from "../../../models/SiteConstants";
import "../index.css";
import { PlayCB } from "../types";

interface ModuleProps
{
    on_play: PlayCB,
    on_preview: PlayCB,
    times_viewed: number,
    mod: any,
    folder_id: any
    class_id: any,
    urlAWS: any;
}

export class Module extends Component<ModuleProps, any>
{

    constructor(props)
    {
        super(props);
        this.state = {
            times_viewed: this.props.times_viewed,
            files: [],
            expanded: false,
            urlAWS: this.props.urlAWS,
            lessonUrl: null
        };
    }

    componentDidMount()
    {
        this.buildFileList(this.props.folder_id);
    }

    // fetch curriculum of class
    buildFileList(id)
    {
        SiteStore.getFolderList(id, (response) =>
        {
            let folderList = response.data;
            if (folderList && folderList.entries && folderList.entries.length > 0) {
                let files: { name: string, id: number }[] = [];
                for (let e of folderList.entries) {
                    if (e.type === "file") {
                        let found = this.props.mod.mod_files.find((i) =>
                        {
                            if (i.name === e.name) {
                                return true;
                            }
                            return false;
                        })
                        if (found || e.name === this.props.mod.mod_presentation) {
                            files.push({ name: e.name, id: e.id });
                        }
                    }
                }
                this.setState({
                    files: files
                })
            } else {
                //this.setState({ fileList: [] });
            }

        });

    }

    expandContract()
    {
        this.setState({
            expanded: !this.state.expanded
        });
    }

    chevronClicked()
    {
        this.setState({
            expanded: !this.state.expanded
        });
    }

    /*target="_blank" rel="noopener noreferrer" href={item.link}*/
    renderLink(item)
    {
        if (item.link) {
            return (<li>
                <div className="curriculum-list-item-link"
                    onClick={
                        (e) =>
                        {
                            e.stopPropagation();
                            window.open(item.link, "_blank")
                        }}>
                    {item.name}
                </div>
            </li>)
        }
        else if (item.video) {
            return (<li style="text-decoration: underline;">
                <div className="curriculum-list-item-link"
                    onClick={
                        (e) =>
                        {
                            e.stopPropagation();
                            this.props.on_play(this.props.mod.mod_key, item.video, item.name)
                        }}>
                    {item.name}
                </div>
            </li>)
        }
        return (<li className="curriculum-list-item">{item.name}</li>)
    }

    renderList(items)
    {
        return items.length > 4 ? (
            <ul className="curriculum-list-2">
                {items.map((e) => (
                    this.renderLink(e)
                ))}
            </ul>
        ) :
            (
                <ul className="curriculum-list-1">
                    {items.map((e) => (
                        this.renderLink(e)
                    ))}
                </ul>
            )
    }

    renderVideoList(items)
    {
        return (
            <div className="curriculum-embedded-videos">

                {items.map((item) =>
                {
                    if (!item.video) {
                        return (<div />)
                    }
                    return (
                        <div className="curriculum-embedded-video">
                            <VideoBlock
                                on_play={this.props.on_play}
                                url={item.video}
                                mod_key={this.props.mod.mod_key}
                                name={item.name}
                            >
                            </VideoBlock>
                            <div className="curriculum-embedded-video-description">
                                <div style="display:flex; flex-direction: column;">
                                    <div>{item.name}</div>
                                    <div>{item.duration}</div>
                                </div>
                            </div>
                        </div>
                    )
                })}

            </div>

        )
    }

    getFileIcon(fileName, itemType)
    {
        if (itemType === 'folder') {
            return "/res/icons/24/file.png"; // or whatever the folder icon path is
        }

        if (fileName.endsWith('.pdf')) {
            return "/res/icons/24/pdf.png";
        } else if (fileName.endsWith('.pptx')) {
            return "/res/icons/24/pptx.png";
        } else if (fileName.endsWith('.jpeg')) {
            return "/res/icons/24/image.png";
        } else if (fileName.endsWith('.docx')) {
            return "/res/icons/24/docx.png";
        } else if (fileName.endsWith('.xls') || fileName.endsWith('.xlsx')) {
            return "/res/icons/24/xls.png";
        }

        return "/res/icons/48/file-text.svg";
    };

    playPresentation() {
        let found = this.state.files.find(e => {
            if (e.name === this.props.mod.mod_presentation) {
                return true;
            }
            return false;
        });
    
        let full_url = this.props.urlAWS + '\\' + this.props.mod.mod_name + '\\index.html'
    
        if (found) {
            SiteStore.getEmbededList(found.id, this.props.class_id, SiteConstants.curriculumActions.preview, found.name, (resp) => {
                let urlSend = resp;
                let fileName = found.name as string;
    
                if (fileName == "") {
                    // This is an online presentation
                    urlSend = full_url;
                }
    
                // Encode the external URL to pass it as a parameter
                const encodedUrl = encodeURIComponent(urlSend);
                const lessonViewerUrl = `/class/${this.props.class_id}/lesson-viewer?url=${encodedUrl}`;
    
                window.open(lessonViewerUrl, "_blank");
            });
        } else {
            // There is no file name, so this is an online presentation
            let urlSend = full_url;
            let fileName = "";
            const encodedUrl = encodeURIComponent(urlSend);
            const lessonViewerUrl = `/class/${this.props.class_id}/lesson-viewer?url=${encodedUrl}`;
    
            window.open(lessonViewerUrl, "_blank");
        }
    }

    downloadFile(id, name)
    {
        SiteStore.getDownloadFileUrl(id, this.props.class_id, SiteConstants.curriculumActions.downloadFile, name, (downloadLink) =>
        {
            SiteStore.downloadFile(downloadLink, name);
        });
    }

    render()
    {
        let kit = "";
        let toolset = "";
        let consumables = "";
        let additional = "";
        let count = 0;
        let className = "curriculum-box" + (this.state.expanded ? "-expanded" : "");
        if (this.props.mod.mod_kits.length > 0) {
            kit = `grid-column: ${(count % 2) + 1}; grid-row: ${Math.floor(count / 2) + 1}`
            count++;
        }
        if (this.props.mod.mod_toolsets.length > 0) {
            toolset = `grid-column: ${(count % 2) + 1}; grid-row: ${Math.floor(count / 2) + 1}`
            count++;
        }
        if (this.props.mod.mod_consumables.length > 0) {
            consumables = `grid-column: ${(count % 2) + 1}; grid-row: ${Math.floor(count / 2) + 1}`
            count++;
        }
        if (this.props.mod.mod_additionals.length > 0) {
            additional = `grid-column: ${(count % 2) + 1}; grid-row: ${Math.floor(count / 2) + 1}`
            count++;
        }
        return (
            <div className={className}>
                <div className="curriculum-title">
                    <div className="curriculum-name">{this.props.mod.mod_name}</div>
                    {
                        this.state.expanded && this.props.mod.mod_name !== "Additional Materials" ? (
                            <div style="padding-top: 20px; width: 100%;">
                                        <Button  // the Start Lesson button 
                                            style={{
                                                backgroundColor: "rgb(84, 165, 221)",
                                                border: "1px solid rgb(84, 165, 221)",
                                                background: "rgb(84, 165, 221)",
                                            }}
                                            onClick={(e) => { e.stopPropagation(); this.playPresentation() }}>
                                            <div style="display:flex; align-items:center">
                                                <div>Start Lesson</div>
                                                <div style="width:7px;"></div>
                                                <img style="width:15px;" src="/res/icons/curriculum/present.png"></img>
                                            </div>
                                        </Button>
                            </div>
                        ) : (
                            <div />
                        )
                    }
                </div>
                
                <div className="curriculum-details">
                    <div className="curriculum-overview" onClick={(e) => { this.expandContract() }}>
                        <div className="curriculum-description">{this.props.mod.mod_desc}</div>
                        <div className="tutorial-spacing"></div>
                        <div className="tutorial-block-details">
                            <Tags tags={this.props.mod.mod_tags}></Tags>
                        </div>
                    </div>
                    {
                        this.state.expanded ? (
                            <div className="curriculum-details-hidden">
                                <hr style="margin-top: 14px;"></hr>
                                {
                                    this.props.mod.mod_concepts.length > 0 ?

                                        (<div className="curriculum-concepts">
                                            {SiteStore.translate("KEY_VOCAB_CONCEPTS")}:&nbsp;
                                            {this.props.mod.mod_concepts.join(", ")}
                                        </div>) : (<div />)
                                }
                                <div style="height: 10px"></div>

                                {this.props.mod.mod_activities.length > 0 ? (
                                    <div className="curriculum-activities">
                                        <div className="curriculum-section">{SiteStore.translate("LESSON_PREP")}</div>
                                        {
                                            this.renderVideoList(this.props.mod.mod_activities)
                                        }
                                    </div>
                                ) : (<div />)}

                                {
                                    count > 0 ? (
                                        <div>
                                            <div style="height: 20px"></div>
                                            <div className="curriculum-section">{SiteStore.translate("MATERIALS_NEEDED")}</div>

                                            <div className="curriculum-needs">
                                                {
                                                    kit !== "" ? (
                                                        <div className="curriculum-materials" style={kit}>
                                                            <div className="description font-bold">{SiteStore.translate("KIT")}</div>
                                                            {this.renderList(this.props.mod.mod_kits)}
                                                        </div>
                                                    ) : (
                                                        <div />
                                                    )
                                                }
                                                {
                                                    toolset !== "" ? (
                                                        <div className="curriculum-materials" style={toolset}>
                                                            <div className="description font-bold">{SiteStore.translate("TOOLSET")}</div>
                                                            {this.renderList(this.props.mod.mod_toolsets)}
                                                        </div>
                                                    ) : (
                                                        <div />
                                                    )
                                                }
                                                {
                                                    consumables !== "" ? (
                                                        <div className="curriculum-materials" style={consumables}>
                                                            <div className="description font-bold">{SiteStore.translate("CONSUMABLES")}</div>
                                                            {this.renderList(this.props.mod.mod_consumables)}
                                                        </div>
                                                    ) : (
                                                        <div />
                                                    )
                                                }
                                                {
                                                    additional !== "" ? (
                                                        <div className="curriculum-materials" style={additional}>
                                                            <div className="description font-bold">{SiteStore.translate("ADDITIONAL_MATERIALS")}</div>
                                                            {this.renderList(this.props.mod.mod_additionals)}
                                                        </div>
                                                    ) : (
                                                        <div />
                                                    )
                                                }

                                            </div></div>) : (<div />)
                                }
                                <div style="height: 10px"></div>
                                <div className="curriculum-section">{SiteStore.translate("DOWNLOADS")}</div>
                                <FileList class_id={this.props.class_id} folder_id={this.props.folder_id}></FileList>
                            </div>
                        ) : (<div />)
                    }
                </div>
                <div className="curriculum-arrow" onClick={(e) => this.chevronClicked()}>
                    {
                        this.state.expanded ?
                            <img src="/res/icons/24/circle-chevron-up.svg" /> :
                            <img src="/res/icons/24/circle-chevron-down.svg" />
                    }
                </div>
            </div>
        )
    }

}

export default Module;
