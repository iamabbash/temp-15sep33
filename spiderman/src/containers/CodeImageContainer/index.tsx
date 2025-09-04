import { Component } from 'react';
import {h} from "preact";
import SelectedCodeWidget from "../../components/CodeInput/SelectedCodeWidget";

export class CodeImageContainer extends Component<any, any> {

    public render(props) {
        let selection = props.selection;
        let children = props.children;

        return (
            <div className="code-shape-container">
                {
                    selection.map(shape => {
                        return (
                            <SelectedCodeWidget index={shape.index} url={shape.url} />
                        );
                    })
                }
                { children ? children : (<div style="display:none;" />) }
            </div>
        );
    }
}

export default CodeImageContainer;