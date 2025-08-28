import { Component } from 'react';
import { h } from "preact";
import './index.css';
import CodeImageContainer from "../../containers/CodeImageContainer";
import { ShapeEntry } from "../ClassManagement/ShapeEntry";
import SiteStore from '../../models/SiteStore';

class CodeInput extends Component<any, any> {
    state = {
        showShapes: true,
        collapseShapes: false,
        code: Array<string>(),
        populated: false
    }
    private letters = '0123456789'.split('');
    private glyphs = new Map<string, string[]>();
    private prefix = "glyphs";
    private codeLength = 5;
    private setParentCode = function (code) { }
    private shapeName = SiteStore.translate("SHAPES");

    constructor(props) {
        super(props);
        this.glyphs = props.glyphs;
        if (props.setParentCode) {
            this.setParentCode = props.setParentCode;
        }
        if (props.prefix) {
            this.prefix = props.prefix;
        }
        if (props.shapeName) {
            this.shapeName = props.shapeName;
        }
        if (props.codeLength) {
            this.codeLength = props.codeLength;
        }
        // For whatever reason, `this.setState` "is not a function" if you don't bind the functions to this:
        this.tappedShapes = this.tappedShapes.bind(this);
        this.tappedNumbers = this.tappedNumbers.bind(this);
        this.addLetter = this.addLetter.bind(this);
        this.helpAddLetter = this.helpAddLetter.bind(this);
        this.clearLetters = this.clearLetters.bind(this);
        this.setCode = this.setCode.bind(this);
        this.setCodeFromText = this.setCodeFromText.bind(this);
        this.toggleShapes = this.toggleShapes.bind(this);
        this.handleNextClick = this.handleNextClick.bind(this);

        if (props.code) {
            this.setCode(props.code);
        }
    }

    public componentDidUpdate(prevProps) {
        if (prevProps.code != this.props.code) {
            this.setCodeFromText(this.props.code);
        }
    }

    public render(props) {
        let selection = [...Array(this.codeLength).keys()].map((index) => {
            return {
                index: index,
                url: this.glyphs[this.state.code[index]]
            }
        });
        let renderButtons = true;
        if (props.renderButtons !== undefined) {
            renderButtons = props.renderButtons;
        }
        let hideSubmit = false
        if (props.hideSubmit !== undefined) {
            hideSubmit = props.hideSubmit;
        }

        let codeIsValid = () => {
            if (typeof (props.code) == 'string') {
                return props.code.length > 0;
            } else if (typeof (props.code) == 'object') {
                return props.code.length > 0;
            } else {
                return false;
            }
        }

        let resetClickHandler = () => {
            this.setCodeFromText(props.code);
        }

        return (
            <div>
                <div id="radio_buttons" className="m-t-20p">
                    <input type="radio" name={this.prefix + "method"} value="1" checked={this.state.showShapes} onClick={this.tappedShapes} />
                    <div className="option-label">{this.shapeName}</div>
                    <input type="radio" name={this.prefix + "method"} value="0" checked={!this.state.showShapes} onClick={this.tappedNumbers} />
                    <div className="option-label">{SiteStore.translate("NUMBERS")}</div>
                </div>
                <div className={this.state.showShapes ? 'hidden-element' : ''}>
                    <input class="pure-input-1-4 textentry" id="codeField" type="text"
                        placeholder={this.prefix == "class" ? SiteStore.translate("ENTER_CLASS_CODE") : SiteStore.translate("ENTER_PROJECT_CODE")}
                        name={this.prefix + "code"}
                        value={this.state.code.join('')}
                        onChange={(e) => { this.setCodeFromText(e.currentTarget.value) }} />
                </div>
                <br />
                <div className={this.state.showShapes ? '' : 'hidden-element'}>
                    <CodeImageContainer selection={selection} children={this.collapsedRender()} />
                    {
                        this.state.collapseShapes ?
                            (<div style="display:none;" />) :
                            (<ShapeEntry glyphs={this.glyphs} addLetter={this.addLetter} />)
                    }
                </div>
                {
                    renderButtons ? (
                        <div>
                            {/* <button type="button" className="pure-button pure-button-secondary spaced" onClick={this.clearLetters}>{SiteStore.translate("CLEAR")}</button> */}

                            {hideSubmit ? (<div></div>)
                                : (<button type="submit" className="pure-button pure-button-primary spaced">{SiteStore.translate("SUBMIT")}</button>)
                            }
                        </div>
                    ) : (<div></div>)
                }

            </div>
        );
    }

    private collapsedRender() {
        return this.state.populated ?
            this.state.collapseShapes ? (
                <button type="button" class="char-field">
                    <img src="/res/arrows/arrow-down.png" class="selected-shape" onClick={this.toggleShapes} />
                </button>
            ) : (
                <button type="button" className="char-field">
                    <img src="/res/arrows/arrow-up.png" class="selected-shape" onClick={this.toggleShapes} />
                </button>
            )
            : (<div style="display:none" />);
    }

    private toggleShapes() {
        this.state.collapseShapes = !this.state.collapseShapes;
        this.setState(this.state);
    }

    private clearLetters() {
        let copy = Object.assign({}, this.state);
        copy.code = [];
        copy.populated = false;
        copy.collapseShapes = false;
        this.setState(copy);
        this.setParentCode(copy.code);
    }

    private tappedShapes() {
        this.state.showShapes = true;
        this.setState(this.state);
    }

    private tappedNumbers() {
        this.state.showShapes = false;
        this.setState(this.state);
    }

    private addLetter(letter) {
        this.helpAddLetter(letter, true);
    }

    private handleNextClick = () => {
        if (this.state.code.length === this.codeLength) {
            this.state.collapseShapes = true;
            this.state.populated = true;
            this.setState(this.state);
        }
    }

    private helpAddLetter(letter, updateState) {
        if (this.state.code.length >= this.codeLength || this.letters.indexOf(letter) == -1) {
            if (updateState) {
                this.setState(this.state);
            }
            return
        }
        this.state.code.push(letter);
        if (updateState) {
            this.setState(this.state);
        }
        this.setParentCode(this.state.code);
    }

    private setCodeFromText(value) {
        this.setCode(value);
    }

    private setCode(value) {
        if (typeof (value) == 'string') {
            this.state.code = value.split('');
        } else {
            this.state.code = value;
        }
        this.setParentCode(this.state.code);
    }
}

export default CodeInput;
