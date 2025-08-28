import BaseComponent from "../BaseComponent";
import { h } from "preact";
import SiteStore from "../../models/SiteStore";


export class ControlLink extends BaseComponent {
    public render(props: any) {
        let img: any;
        if (props.img) {
            img = <img src={props.img} className="control-button-img m-r-10p" />;
        }

        return (
            <button class="primaryBtn" onClick={SiteStore.archivePrograms}>
                {img}
                {props.text}
            </button>
        );
    }
}

export default ControlLink;