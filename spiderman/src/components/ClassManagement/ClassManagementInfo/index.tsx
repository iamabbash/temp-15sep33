import BaseComponent from "../../BaseComponent";
import {h} from "preact";
import CodeInput from "../../CodeInput";
import SiteStore from "../../../models/SiteStore";

export class ClassManagementInfo extends BaseComponent {

    public render(props) {
        let classInfo = props.classInfo;
        let name = '';
        if(classInfo && classInfo.name) {
            name = classInfo.name;
        }

        return (
            <div className="section">
                <h2>{SiteStore.translate("CLASS")}: {name}</h2>
                <h3>{SiteStore.translate("PROJECT_TYPE")}: {classInfo.project_name}</h3>
            </div>
        );
    }

}

export default ClassManagementInfo;
