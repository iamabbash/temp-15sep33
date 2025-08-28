

import {Component} from "preact";
import SiteModel from "../../models/SiteModel";

abstract class BaseComponent extends Component<any, any> {
    constructor() {
        super();
    }
    public componentWillUnmount() {
        SiteModel.removeListeners(this);
    }
}

export default BaseComponent;