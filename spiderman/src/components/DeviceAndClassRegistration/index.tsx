import { Component } from 'react';
import { h } from "preact";
import ShapeInput from "../ShapeInput";
import FoodInput from "../FoodInput";
import './index.css';
import SiteStore from '../../models/SiteStore';
import { Tooltip } from 'primereact/tooltip';

class DeviceAndClassRegistration extends Component<any, any> {
    state = {
        showDevice: false,
        showSubmit: false,
        classPopulated: false,
        devicePopulated: false,
        classCode: [],
        deviceCode: [],
        errorMessage: ""
    }

    newUser: boolean = true;

    constructor() {
        super();
        this.setState = this.setState.bind(this);
        this.onClassInputChanged = this.onClassInputChanged.bind(this);
        this.onDeviceInputChanged = this.onDeviceInputChanged.bind(this);
        this.showDevice = this.showDevice.bind(this);
        this.showClass = this.showClass.bind(this);
        this.handleNextClick = this.handleNextClick.bind(this);
        this.clearClassCode = this.clearClassCode.bind(this);
        this.clearDeviceCode = this.clearDeviceCode.bind(this);
    }

    componentDidMount() {
        // Error message will be assigned through codes to support multilingual
        const errorMessages = {
            "#invalid": SiteStore.translate("ERROR_CODE"),
            "#missing_code": SiteStore.translate("ERROR_EMPTY")
        };

        // hash from url will be matched with error codes to display error message
        const hash = window.location.hash;
        if (hash) {
            const errorMessage = errorMessages[hash] ? errorMessages[hash] : hash.replace('#', "");
            this.setState({ errorMessage });
        }
    }

    showDevice() {
        this.setState({
            showDevice: true,
            errorMessage: ""
        });
    }

    showClass() {
        this.setState({
            showDevice: false,
            errorMessage: ""
        });
    }

    computeSubmit(classCode, deviceCode) {
        return classCode.length == 5 && deviceCode.length == 5;
    }

    onClassInputChanged(value) {
        this.state.classCode = value;
        this.state.classPopulated = value.length == 5;
        this.state.showSubmit = this.computeSubmit(value, this.state.deviceCode);
        this.setState(this.state);
    }

    onDeviceInputChanged(value) {
        this.state.deviceCode = value;
        this.state.devicePopulated = value.length == 5;
        this.state.showSubmit = this.computeSubmit(this.state.classCode, value);
        this.setState(this.state);
    }

    async handleNextClick() {
        const classCode = this.state.classCode.join('');
        const result = await SiteStore.validateClassCode(classCode);

        if (result.success) {
            this.showDevice();
        } else {
            this.setState({ errorMessage: result.errorMessage });
        }
    }

    clearClassCode() {
        this.onClassInputChanged([]);
    }

    clearDeviceCode() {
        this.onDeviceInputChanged([]);
    }

    render(props) {
        return (
            <div>
                {this.classInput()}
                {this.deviceInput()}
                <div className="switch-msg m-b-20p">
                    <a href="/signin">{SiteStore.translate("USE_AN_ACCOUNT")}</a>
                </div>
            </div>
        );
    }

    classInput() {
        let className = this.state.showDevice ? 'class animate-hidden' : 'class';
        return (
            <div className={className}>
                <div id="framing-code">
                    <div className="class-code-content">
                        {this.state.errorMessage &&
                            <div className="incorrect-code-shown">{SiteStore.translate(this.state.errorMessage)}</div>
                        }
                        <h1 className="class-code-heading">{SiteStore.translate("CLASS_CODE")}</h1>
                        <FoodInput prefix='class' hideSubmit={true} setParentCode={this.onClassInputChanged} code={this.state.classCode} clearCode={this.clearClassCode} />
                        <div className="code-button-container">
                            <button type="button" className="code-button" onClick={this.clearClassCode}>
                                {SiteStore.translate("CLEAR")}
                            </button>
                            <button type="button" className="code-button next-button" onClick={this.handleNextClick}>
                                {SiteStore.translate("Next")}
                                <img src="/res/icons/50/next-icon.svg" alt="Next" />
                            </button>
                        </div>
                        <img id="code-tooltip-icon" src="/res/icons/24/code-tool-tip.svg" alt="Info icon" className="code-tooltip-icon" />
                        <Tooltip target="#code-tooltip-icon" content={SiteStore.translate("CLASS_CODE_TOOLTIP")} className="custom-tooltip" />
                    </div>
                </div>
            </div>
        );
    }

    deviceInput() {
        let className = this.state.showDevice ? 'device' : 'device animate-hidden';
        return (
            <div className={className}>
                <div id="framing-code">
                    <div className="project-code-content">
                        {this.state.errorMessage &&
                            <div className="incorrect-code-shown">{SiteStore.translate(this.state.errorMessage)}</div>
                        }
                        <h1 className="class-code-heading">{SiteStore.translate("PROJECT_CODE")}</h1>
                        <ShapeInput prefix='device' hideSubmit={true} setParentCode={this.onDeviceInputChanged} code={this.state.deviceCode} clearCode={this.clearDeviceCode} />
                        <div className="code-button-container">
                            <button type="button" className="code-button back-button" onClick={this.showClass}>
                                <img src="/res/icons/50/back-icon.svg" alt="Back" />
                                {SiteStore.translate("Back")}
                            </button>
                            <button type="button" className="code-button" onClick={this.clearDeviceCode}>
                                {SiteStore.translate("CLEAR")}
                            </button>
                            <button id='LoginForm' type="submit" className="code-button" disabled={!this.state.showSubmit}>
                                {SiteStore.translate("SUBMIT")}
                            </button>
                            <img id="project-tooltip-icon" src="/res/icons/24/project-tool-tip.svg" alt="Info icon" className="code-tooltip-icon" />
                            <Tooltip target="#project-tooltip-icon" content={SiteStore.translate("PROJECT_CODE_TOOLTIP")} className="custom-tooltip" />
                        </div>
                    </div>
                </div>
            </div>
        )
    }
}

export default DeviceAndClassRegistration;