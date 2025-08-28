import {h} from "preact";
import CodeInput from "../CodeInput";
import ShapeConstants from "../../models/ShapeConstants";

class ShapeInput extends CodeInput {
    constructor(props) {
        props.glyphs = ShapeConstants.shapes;
        if(!props.prefix) {
            props.prefix = 'shapes';
        }
        super(props)
    }
}

export default ShapeInput;