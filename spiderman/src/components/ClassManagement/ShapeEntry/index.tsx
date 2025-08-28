import {Component} from "preact";
import ShapeModel from "../../../models/ShapeConstants";
import './index.css';
import {h} from 'preact';

export class ShapeEntry extends Component<any, any> {
    private glyphs = new Map<string, string[]>();

    constructor(props) {
        super(props);
        this.glyphs = props.glyphs;
    }

    public render(props) {
        let addLetter = props.addLetter;

        return (
            <div id="shapes">
                {
                    this.firstHalfShapeImages().map(key => (
                        <a id={'letter' + key} className="pure-button pure-button-secondary spaced round-border-button" onClick={() => { addLetter(key) }} data-value={key}>
                            <img alt={key} src={this.glyphs[key]} className={'button-image-shape'}/>
                        </a>
                    ))
                }
                <br />
                {
                    this.secondHalfShapeImages().map(key => (
                        <a data-value={key} id={'letter' + key} className="pure-button pure-button-secondary spaced round-border-button" onClick={() => { addLetter(key) }}>
                            <img alt={key} src={this.glyphs[key]} className={'button-image-shape'}/>
                        </a>
                    ))
                }
            </div>
        );
    }

    private firstHalfShapeImages() {
        return this.shapeImages().slice(0, Math.ceil(this.shapeImages().length / 2));
    }

    private secondHalfShapeImages() {
        return this.shapeImages().slice(0 - this.shapeImages().length / 2);
    }

    private shapeImages() {
        return Object.keys(this.glyphs).sort();
    }
}

export default ShapeEntry;