import BaseComponent from "../BaseComponent";
import { h } from "preact";

export class ControlButton extends BaseComponent {
    public render(props: any) {
        let img: any;
        if (props.img) {
            img = <img src={props.img} class="control-button-img m-r-10p" />;
        }

        return (
            <div className="primaryBtn" onClick={props.action}>
                {img}
                {props.text}
            </div>
        );
    }
}

export default ControlButton;