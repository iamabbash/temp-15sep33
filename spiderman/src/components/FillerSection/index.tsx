import BaseComponent from "../BaseComponent";
import {h} from "preact";

export class FillerSection extends BaseComponent {
    public render( props: any ) {
        return (<div class="section"><br/><br/></div>);
    }
}

export default FillerSection;