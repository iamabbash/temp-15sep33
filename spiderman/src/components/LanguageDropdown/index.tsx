import { h } from "preact";
import BaseComponent from "../BaseComponent";

export default class LanguageDropdown extends BaseComponent {
    constructor() {
        super();

        this.state = {
            "selectedLanguage": localStorage.getItem("lang")
        };
    }

    // switch language changes
    public handleLanguageChange(e) {
        localStorage.setItem("lang", e.target.value);
        window.location.reload();
    }

    // Language switcher for Spiderman and Login screens
    public render() {
        return (
            <div>
                {/* <select className="lang-dropdown" value={this.state.selectedLanguage} onChange={this.handleLanguageChange}>
                    <option value="en">English</option>
                    <option value="hn">Hindi</option>
                </select> */}
            </div>
        );
    }
}