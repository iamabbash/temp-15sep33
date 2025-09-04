import {Component} from "react";
import {h} from "preact";

export class SelectedCodeWidget extends Component<any, any> {

    public render(props) {
        let index = props.index;
        let url = props.url;
        return (
            <button type="button" className="char-field">
                <img className="selected-shape"
                     id="shape${index}"
                     src={url}
                     onError={(event) => event.currentTarget.style.display = 'none'}
                     onLoad={(event) => event.currentTarget.style.display = 'block'}
                />
            </button>
        );
    }
}

export default SelectedCodeWidget;