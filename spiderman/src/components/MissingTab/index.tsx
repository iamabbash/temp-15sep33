import BaseComponent from "../BaseComponent";
import {h} from "preact";
import SiteStore from "../../models/SiteStore";


export class MissingTab extends BaseComponent {
    public render( props: any) {
        return (<div class="main-area">
            <div class="section-container">
                <div class="section">
                    <h2>{SiteStore.translate("MISSING_TAB")}</h2>
                </div>
            </div>
        </div>);
    }
}

export default MissingTab;