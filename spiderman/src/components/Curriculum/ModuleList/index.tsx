import { Component, Fragment, h } from "preact";
import { Dialog } from 'primereact/dialog';
import { Skeleton } from "primereact/skeleton";
import SiteConstants from "../../../models/SiteConstants";
import SiteStore from "../../../models/SiteStore";
import BuildVideos from "../BuildVideos";
import "../index.css";
import Module from "../Module";
import NumberedVideoTutorial from "../NumberedVideoTutorial";
import { TextBlock } from "../TextBlock";
import VideoTutorial from "../VideoTutorial";

type Bookmark = {
    times_viewed: number;
};

interface ModuleListProps
{
    folder_id: any,
    class_id: any,
    separator: string
}

export class ModuleList extends Component<ModuleListProps, any>
{

    private bookmarks: { [key: string]: Bookmark } = {};
    private folderList: { [key: string]: number } = {};
    private iframeStyle = ModuleList.IFRAME_VIDEO;
    private mods: any[] = [];
    private className = "curriculum-container";
    private name = null;
    private urlAWS = null;

    private static IFRAME_VIDEO = { width: '50vw', height: '33vw' };
    private static IFRAME_DOC = { width: '95vw', height: '95vw' };

    constructor()
    {
        super();
        this.state = {
            isLoading: true,
            isPlaying: false,
            video: null,
            name: null,
            urlAWS: null,
            downloadingFiles: {},
            canCreateTicket: SiteStore.checkFunction(SiteConstants.functions.can_create_support_ticket),
        };
    }

    componentDidMount()
    {
        this.fetchState();
    }

    fetchState()
    {
        SiteStore.getProgress(this.props.class_id, (bookmarks) =>
        {
            this.bookmarks = bookmarks;

            this.fetchCurriculum();
        })
    }

    fetchCurriculum()
    {
        SiteStore.getCurriculumDetailsByFolder(this.props.folder_id, (details) =>
        {
            if (details.mods) {
                this.name = details.name;
                this.urlAWS = details.urlAWS;
                this.mods = details.mods
                    .sort((a, b) =>
                    {
                        if (a.mod_index < b.mod_index) {
                            return -1;
                        } else if (a.mod_index > b.mod_index) {
                            return 1;
                        }
                        return 0;
                    })
            }
            this.buildFolderList(this.props.folder_id);
        });
    }

    // fetch curriculum of class
    buildFolderList(id, prefix?)
    {
        SiteStore.getFolderList(id, (response) =>
        {
            let folderList = response.data;
            if (folderList && folderList.entries && folderList.entries.length > 0) {
                for (let e of folderList.entries) {
                    let name = prefix ? prefix + "/" + e.name : e.name;
                    if (e.type === "folder") {
                        //this.buildFolderList(e.id, prefix? prefix + "/" + e.name : e.name );
                        this.folderList[name] = e.id;
                    }
                    else if (e.type === "file") {
                        //this.fileMap[name] = e.id;
                        /*
                        SiteStore.getEmbededList(e.id, (resp) => {
                        });
                        */

                    }
                }
            } else {
                //this.setState({ fileList: [] });
            }
            this.fetchDone();
        });

    }

    fetchDone()
    {
        this.setState({
            isLoading: false,
        });
    }

    openLink(key: string, url: string, name: string, isDoc: boolean)
    {
        this.iframeStyle = ModuleList.IFRAME_VIDEO;
        let onlineCurr = false;
        if (isDoc) {
            if (name == "") {
                onlineCurr = true;
            } else {
                this.iframeStyle = ModuleList.IFRAME_DOC;
            }            
        }
        if (onlineCurr) {
            //open new tab
            const newWindow = window.open(url, '_blank', 'noopener, noreferrer');
            if (newWindow) newWindow.opener = null;
        } else {
            let timesVisited = 1;
            
            let bookmark = this.bookmarks[key] !== undefined ? this.bookmarks[key] : {times_viewed: 0};
            bookmark.times_viewed += 1;
            timesVisited = bookmark.times_viewed;

            SiteStore.setProgress(this.props.class_id, key, timesVisited, () =>
            {
            });
            this.setState({
                isPlaying: true,
                video: url,
                name: name
            });    
        }
    }

    closeVideo()
    {
        this.setState({
            isPlaying: false
        });
    }

    // Render skeleton
    renderSkeleton()
    {
        return (
            <div className={this.className}>
                {[1, 2, 3].map(index => (

                    <div key={index} className="curriculum-box-skeleton" >
                        <Skeleton shape="rectangle" width="100%" height="100px" />
                    </div>
                ))}
            </div>
        );
    }

    renderModule(mod, timesVisited)
    {
        if (mod.mod_type === "numbered-link") return (
            <NumberedVideoTutorial
                mod={mod}
                times_viewed={timesVisited}
                on_play={(key, url, name) => this.openLink(key, url, name, false)}
            >
            </NumberedVideoTutorial>
        )
        else if (mod.mod_type === "link") return (
            <VideoTutorial
                mod={mod}
                times_viewed={timesVisited}
                on_play={(key, url, name) => this.openLink(key, url, name, false)}
            >
            </VideoTutorial>
        )
        else if (mod.mod_type === "curriculum") {
            return (
                <Module
                    mod={mod}
                    folder_id={this.folderList[mod.mod_folder]}
                    times_viewed={timesVisited}
                    class_id={this.props.class_id}
                    on_play={(key, url, name) => this.openLink(key, url, name, false)}
                    on_preview={(key, url, name) => this.openLink(key, url, name, true)}
                    urlAWS={this.urlAWS}
                >
                </Module>
            )
        }
        else if (mod.mod_type === "build-videos") return (
            <BuildVideos
                mod={mod}
                times_viewed={timesVisited}
                on_play={(key, url, name) => this.openLink(key, url, name, false)}
            >
            </BuildVideos>
        )
        else if (mod.mod_type === "separator") return (
            <hr className="curriculum-separator"></hr>
        )
        else if (mod.mod_type === "text-block") return (
            <TextBlock text={mod.mod_text} header={mod.mod_name}></TextBlock>
        )
        return (<div />)
    }

    renderLessons()
    {
        return (
            <div className={this.className}>
                {
                    this.mods.length == 0 ?
                        (
                            <div className="no-content-message">
                                {SiteStore.translate("NO_TOOLS_FOUND")}
                            </div>
                        ) :
                        (
                            this.mods.map((mod, cur) =>
                            {
                                let timesVisited = 0;
                                let bookmark = this.bookmarks[mod.mod_key];
                                let displaySeparator = true;
                                const next = cur < this.mods.length - 1 ? this.mods[cur + 1] : undefined;
                                if (next && next.mod_type === "separator") {
                                    displaySeparator = false;
                                }
                                else if (mod.mod_type === "separator") {
                                    displaySeparator = false;
                                }
                                else if (cur == this.mods.length - 1) {
                                    displaySeparator = false;
                                }
                                if (bookmark) {
                                    timesVisited = bookmark.times_viewed;
                                }
                                if (displaySeparator) return (
                                    <Fragment>
                                        {this.renderModule(mod, timesVisited)}
                                        <hr className={this.props.separator}></hr>
                                    </Fragment>
                                )
                                return (
                                    this.renderModule(mod, timesVisited)
                                )
                            })
                        )}
            </div>
        )
    }


    render()
    {
        const { isLoading } = this.state;
        return (
            <Fragment>
                <Dialog header={this.state.name} visible={this.state.isPlaying} style={this.iframeStyle} onHide={() => { this.closeVideo() }}>
                    <iframe src={this.state.video} width="100%" height="100%" frameborder="0" allow="autoplay; fullscreen; picture-in-picture; clipboard-write" title=""></iframe>
                </Dialog>


                {isLoading ?
                    (this.renderSkeleton()) :
                    (this.renderLessons())}
            </Fragment>
        );
    }
}

export default ModuleList;
