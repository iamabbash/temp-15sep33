import { Component, h } from "preact";
import { Skeleton } from 'primereact/skeleton';
import TopBar from "../../components/TopBar";
import SiteConstants from "../../models/SiteConstants";
import SiteModel from "../../models/SiteModel";
import SiteStore from "../../models/SiteStore";
import SideBar from "../SideBar";

// Define the type of a Tool from the API response
interface Tool {
    tool_id: number;
    tool_name: string;
    icon_name: string;
    tool_desc: string;
    http_link: string;
}

interface ToolScreenProps {
    classInfo: {
        project_id: number;
        teacher_class_id: number;
    };
}

// Define the state interface for the component
interface ToolScreenState {
    tools: Tool[];
    loading: boolean;
    hasTeacherAccess: any;
}

export class ToolScreen extends Component<ToolScreenProps, ToolScreenState> {
    constructor(props: ToolScreenProps) {
        super(props);

        this.state = {
            tools: [],
            loading: true,
            hasTeacherAccess: SiteStore.checkFunction(SiteConstants.functions.view_manage_classes),
        };
    }

    async componentDidMount() {
        try {
            // Fetch user info to get the code
            await SiteStore._pullUserInfo();

            // Check if the user's code is null
            const userCode = SiteStore.getCode();

            // Update state to show or hide the SideBar
            let projectId;

            if (this.state.hasTeacherAccess) {
                projectId = this.props.classInfo.project_id;
            } else {
                projectId = SiteStore.getProjectId();
            }

            if (!projectId) {
                console.error("Project ID is missing");
                return;
            }

            // Fetch tools from SiteStore using the projectId
            const tools = await SiteStore.getToolsByProject(projectId);
            this.setState({ tools, loading: false });
        } catch (error) {
            console.error("Error fetching tools:", error);
            this.setState({ loading: false });
        }
    }

    // open tile url in new tab, add http/https if not present
    openLink(link: string) {
        if (!link.startsWith('http://') && !link.startsWith('https://')) {
            link = 'https://' + link;
        }
        window.open(link, "_blank", "tools");
    }

    // Render skeleton
    renderSkeleton() {
        return (
            <div className="tile-container">
                {[1, 2, 3].map(index => (
                    <div key={index} className="tile-block skeleton-block">
                        <Skeleton shape="rectangle" width="100%" height="150px" />
                        <div className="text-container">
                            <Skeleton width="70%" className="title-skeleton" />
                            <br />
                            <Skeleton width="90%" className="description-skeleton" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    render() {
        const { tools, loading } = this.state;

        return (
            <div>
                <TopBar selectedMenuItem={SiteModel.pageNames.toolScreen} />
                {this.state.hasTeacherAccess && <SideBar selectedMenuItem={SiteModel.pageNames.toolScreen} classId={this.props.classInfo?.teacher_class_id} />}
                <div className="main-area">
                    <div className="tool-container">
                        <h3 className="tools-heading">Tools</h3>
                        <hr className="separator-horizontal" />
                        {loading ? (
                            this.renderSkeleton()
                        ) : (
                            <div className="tile-container">
                                {tools.length > 0 ? (
                                    tools.map(tool => (
                                        <div
                                            key={tool.tool_id}
                                            className="tile-block"
                                            onClick={() => this.openLink(tool.http_link)}
                                        >
                                            <img
                                                className="icon"
                                                src={`/res/icons/tools/${tool.icon_name}.png`}
                                                alt={tool.tool_name}
                                            />
                                            <div className="text-container">
                                                <div className="title">{tool.tool_name}</div>
                                                <div className="description ellipsis">{tool.tool_desc}</div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="no-content-message">
                                        {SiteStore.translate("NO_TOOLS_FOUND")}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }
}

export default ToolScreen;
