// File: components/NewProgramModal.tsx

import BaseComponent from "../BaseComponent";
import { h, Fragment } from "preact";
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Tooltip } from 'primereact/tooltip';
import { InputSwitch } from 'primereact/inputswitch';
import { Dropdown } from 'primereact/dropdown';
import SiteStore from "../../models/SiteStore";
import './index.css';

export class NewProgramModal extends BaseComponent {

  constructor() {
    super();
    this.state = {
      valueName: "",
      valueType: "",
      projectTypes: [],
      showAll: false
    };
  }

  componentDidMount() {
    const filterNoTinkrCode = true;

    SiteStore.getLicensedProjects((response) => {
      this.setState({ projectTypes: response.data });
    }, filterNoTinkrCode);
  }

  handleClose = () => {
    this.props.action(null, null);
  }

  handleOK = () => {
    this.props.action(this.state.valueName, this.state.valueType);
  };

  handleChangeName = (e) => {
    this.setState({ valueName: e.target.value });
  };

  toggleShowAll = () => {
    this.setState(prevState => ({
      showAll: !prevState.showAll,
      valueType: ""
    }));
  }

  getFilteredProjectTypes = () => {
    const { projectTypes, showAll } = this.state;
    return showAll ? projectTypes : projectTypes.filter(pt => pt.isLicensed === 1);
  }

  render(props: any) {
    const projectTypes = this.getFilteredProjectTypes();

    const header = (
      <Fragment>
        <h5>{SiteStore.translate("CREATE_NEW_PROGRAM")}</h5>
        <hr className="separator-horizontal m-t-20p" />
      </Fragment>

    );

    const footer = (
      <Fragment>
        <hr className="separator-horizontal" />
        <div className="fields button-container">
          <Button label={SiteStore.translate("CANCEL")} className="cancel-license-btn" onClick={this.handleClose} />
          <Button label={SiteStore.translate("CREATE_PROGRAM")} className="create-license-btn" onClick={this.handleOK} />
        </div>
      </Fragment>
    );

    return (
      <Dialog
        header={header}
        footer={footer}
        visible={true}
        onHide={this.handleClose}
        style={{ width: '30vw', minWidth: '500px' }}
        closable={false}
        draggable={false}
        resizable={false}
        contentClassName="dialog-content dialog-content-custom"
      >
        <div className="fields">
          <label>{SiteStore.translate("PROGRAM_NAME")}:<span className="required-star">*</span></label>
          <InputText className="input-field-license" value={this.state.valueName} placeholder={SiteStore.translate("ENTER_PROGRAM_NAME")} onChange={this.handleChangeName} />
        </div>

        {props.teacher && (
          <Fragment>
            <div className="fields">
              <label>{this.state.showAll ? SiteStore.translate("ALL_PROJECT_TYPE") : SiteStore.translate("LICENSE_PROJECT_TYPE")}:<span className="required-star">*</span></label>
              <Dropdown
                className="input-field-license"
                value={this.state.valueType}
                options={projectTypes.length > 0
                  ? projectTypes
                  : [{ project_name: SiteStore.translate("NO_LICENSED_PROJECTS_AVAILABLE"), project_id: -1, disabled: true }]}
                optionLabel="project_name"
                optionValue="project_name"
                placeholder={SiteStore.translate("SELECT_PROJECT_TYPE")}
                onChange={(e) => this.setState({ valueType: e.value })}
              />
            </div>

            <div className="fields toggle-switch-container">
              <InputSwitch inputId="showAllToggle" checked={this.state.showAll} onChange={this.toggleShowAll} />
              <label htmlFor="showAllToggle" className="toggle-switch-label">{SiteStore.translate("SHOW_ALL_PROJECT")}</label>
              <span className="toggle-switch-info">
                <img id="info-icon" src="res/icons/24/circle-help.svg" alt="Info icon" className="info-icon" />
                <Tooltip target="#info-icon" content={SiteStore.translate("SELECT_PROJECT_TYPE_INFO")} className="custom-tooltip" />
              </span>
            </div>

          </Fragment>
        )}

      </Dialog>
    );
  }
}

export default NewProgramModal;