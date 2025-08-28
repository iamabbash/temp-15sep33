import {h} from "preact";
import CodeInput from "../CodeInput";
import FoodConstants from "../../models/FoodConstants";
import SiteStore from "../../models/SiteStore";

class FoodInput extends CodeInput {
    constructor(props) {
        props.glyphs = FoodConstants.foods;
        if(!props.prefix) {
            props.prefix = 'food';
        }
        if(!props.shapeName) {
            props.shapeName = SiteStore.translate("FRUITS");
        }
        super(props)
    }
}

export default FoodInput;
