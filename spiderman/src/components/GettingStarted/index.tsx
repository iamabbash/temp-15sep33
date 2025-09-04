import { h } from "preact";
import SiteConstants from "../../models/SiteConstants";
import SiteModel from "../../models/SiteModel";
import SiteStore from "../../models/SiteStore";
import BaseComponent from "../BaseComponent";
import ModuleList from "../Curriculum/ModuleList";
import SideBar from "../SideBar";
import TopBar from "../TopBar";


export class GettingStarted extends BaseComponent
{

    constructor()
    {
        super();
        this.state = {
            canCreateTicket: SiteStore.checkFunction(SiteConstants.functions.can_create_support_ticket),
            folder_id: undefined
        };
    }

    componentDidMount()
    {
        SiteStore.getGettingStarted((data) =>
        {
            this.setState({
                folder_id: parseInt(data.folder_id)
            })
        })
    }


    render()
    {
        return (
            <div>
                <TopBar selectedMenuItem={SiteModel.pageNames.gettingStarted} />
                {this.state.canCreateTicket && <SideBar selectedMenuItem={SiteModel.pageNames.gettingStarted} />}
                <div className="main-area">
                    <div className="flex-column-vh">

                        <div className="tool-container">
                            <h3 className="tools-heading">Getting Started</h3>
                            <hr className="separator-horizontal" />
                            {this.state.folder_id ? (
                                <ModuleList separator="tutorial-separator" folder_id={this.state.folder_id} class_id={null}></ModuleList>) : <div />
                            }
                        </div>
                    </div>
                </div>
            </div>
        );
    }
}

export default GettingStarted;
