import BaseComponent from "../../components/BaseComponent";
import { h } from "preact";
import SiteStore from "../../models/SiteStore";
import TopBar from "../../components/TopBar";
import SideBar from "../../components/SideBar";
import FoodConstants from "../../models/FoodConstants";
import SiteModel from "../../models/SiteModel";

export class ClassDetails extends BaseComponent {
    private shapes = FoodConstants.foods
    constructor(props) {
        super();

        this.state = {
            isMenuOpen: true,
            timeoutDuration: props.classInfo.login_timer,
            isExpired: props.classInfo.expired
        }
    }

    componentDidMount() {
        this.setState({
            timeoutDuration: this.props.classInfo.login_timer
        });
    }

    componentDidUpdate(prevProps) {
        if (prevProps.classInfo.login_timer !== this.props.classInfo.login_timer) {
            this.setState({
                timeoutDuration: this.props.classInfo.login_timer
            });
        }
    }

    public render(props: any) {
        const handleEditClass = () => {
            SiteStore.doOpenEditClass(props.classInfo.teacher_class_id);
        }

        const tableHeader = () => {
            return (
                <div className="tools-heading">
                    <div className="header-left">
                        <h3 className="text-left m-b-10p">{SiteStore.translate("CLASS")} - {props.classInfo.name}</h3>
                        <span className="grey">{SiteStore.translate("PROJECT_TYPE")} - {props.classInfo.project_name}</span>
                    </div>
                    {!this.state.isExpired &&
                        <div className="header-right">
                            <button className="createBtn" onClick={handleEditClass}>
                                {SiteStore.translate("EDIT_CLASS_DETAILS")}
                                <img width={22} className="m-l-10p" src="/res/icons/50/edit_classes.svg" />
                            </button>
                        </div>
                    }
                </div>
            );
        }

        const formatTimeout = () => {
            const totalHours = this.state.timeoutDuration;
            const days = Math.floor(totalHours / 24);
            const hours = Math.floor(totalHours % 24);
            const minutes = Math.round((totalHours % 1) * 60);

            if (days > 0) {
                return `${days} day${days > 1 ? 's' : ''}`;
            } else if (hours > 0) {
                return `${hours} hour${hours > 1 ? 's' : ''}${minutes > 0 ? ` ${minutes} minute${minutes > 1 ? 's' : ''}` : ''}`;
            } else {
                return `${minutes} minute${minutes > 1 ? 's' : ''}`;
            }
        };

        const renderClassDetails = () => {
            const code = props.classInfo.class_code;
            const codeArray = code.split("");

            const selection = [...Array(5).keys()].map((index) => {
                return {
                    index: index,
                    url: this.shapes[code[index]]
                }
            });

            return (
                <div className="class-details-container">
                    <div className="class-code-section">
                        <div className="section-heading">{SiteStore.translate("CLASS_CODE")}</div>
                        <div className="class-code">
                            {codeArray.map((num, index) => (
                                <div className="code-box" key={index}>{num}</div>
                            ))}
                        </div>
                        <div className="fruit-icons">
                            {selection.map((item, index) => (
                                <div className="fruit-icon" key={index}>
                                    <img width={70} src={item.url} alt={`Fruit ${index}`} />
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="auto-logout-section">
                        <div className="section-heading">Auto-Logout Time</div>
                        <div className="auto-logout-time">
                            <div>{formatTimeout()}</div>
                        </div>
                    </div>
                </div>
            );
        }

        return (
            <div>
                <TopBar selectedMenuItem={SiteModel.pageNames.classDetails} />
                <SideBar selectedMenuItem={SiteModel.pageNames.classDetails} classId={props.classInfo.teacher_class_id} />
                <div className="main-area">
                    <div className="tool-container">
                        {tableHeader()}
                        <hr className="separator-horizontal"></hr>
                        <div className="class-detail-container">
                            {renderClassDetails()}
                        </div>
                    </div>
                </div>
            </div>
        );
    }
}

export default ClassDetails;