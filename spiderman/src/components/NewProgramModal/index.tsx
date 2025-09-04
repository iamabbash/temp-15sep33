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
import SiteConstants from "../../models/SiteConstants";
import './index.css';

export class NewProgramModal extends BaseComponent {
  constructor() {
    super();
    this.state = {
      valueName: "",
      valueType: "",
      valueIcon: "",
      iconPickerVisible: false,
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
    this.props.action(null, null, null);
  }

  handleOK = () => {
    this.props.action(this.state.valueName, this.state.valueType, this.state.valueIcon);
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

  openIconPicker = () => this.setState({ iconPickerVisible: true });
  closeIconPicker = () => this.setState({ iconPickerVisible: false });
  selectIcon = (iconName: string) => {
    this.setState({ valueIcon: iconName, iconPickerVisible: false });
  };

  editIcon = () => this.setState({ iconPickerVisible: true });
  clearIcon = () => this.setState({ valueIcon: "" });

  getIconNames = (): string[] => Object.values(SiteConstants.sketchIcons) as string[];

  render(props: any) {
    const projectTypes = this.getFilteredProjectTypes();
    const iconNames = this.getIconNames();
    const { valueIcon } = this.state;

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

    const iconDailogheader = (
      <Fragment>
        <h5>{SiteStore.translate("Select Icon")}</h5>
        <hr className="separator-horizontal m-t-20p" />
      </Fragment>
    );

    const iconDailogfooter = (
      <Fragment>
        <hr className="separator-horizontal" />
        <div className="fields button-container">
          <Button label="Cancel" className="cancel-license-btn" onClick={this.closeIconPicker} />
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
        {/* Program name */}
        <div className="fields">
          <label>{SiteStore.translate("PROGRAM_NAME")}:<span className="required-star">*</span></label>
          <InputText
            className="input-field-license"
            value={this.state.valueName}
            placeholder={SiteStore.translate("ENTER_PROGRAM_NAME")}
            onChange={this.handleChangeName}
          />
        </div>

        {/* Project type */}
        {props.teacher && (
          <Fragment>
            <div className="fields">
              <label>
                {this.state.showAll ? SiteStore.translate("ALL_PROJECT_TYPE") : SiteStore.translate("LICENSE_PROJECT_TYPE")}:
                <span className="required-star">*</span>
              </label>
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

            <div className="fields">
              <label>Icon:</label>

              {!valueIcon ? (
                <Button
                  label="Browse Icons"
                  className="browse-icons-btn"
                  onClick={this.openIconPicker}
                />
              ) : (
                <div className="browse-icon-preview-stack">
                  <div className="browse-icon-row">
                    <img
                      src={`/res/icons/sketchProjectTypes/${valueIcon}.svg`}
                      alt={valueIcon}
                      className="browse-icon-thumb"
                      width={40}
                      height={40}
                    />
                    <div className="browse-icon-actions-inline">
                      <button
                        type="button"
                        className="browse-icon-action"
                        onClick={this.editIcon}
                        aria-label="Edit icon"
                        title="Edit icon"
                      >
                        <img src="/res/icons/24/edit.png" alt="Edit" className="browse-icon-action-img" />
                      </button>
                      <button
                        type="button"
                        className="browse-icon-action"
                        onClick={this.clearIcon}
                        aria-label="Delete icon"
                        title="Remove icon"
                      >
                        <img src="/res/icons/24/trash.png" alt="Delete" className="browse-icon-action-img" />
                      </button>
                    </div>
                  </div>
                  <div className="browse-icon-name-below">{valueIcon}</div>
                </div>
              )}
            </div>
          </Fragment>
        )}

        {/* Icon picker dialog */}
        <Dialog
          header={iconDailogheader}
          footer={iconDailogfooter}
          visible={this.state.iconPickerVisible}
          onHide={this.closeIconPicker}
          style={{ width: '60vw', maxWidth: '900px' }}
          breakpoints={{ '960px': '80vw', '640px': '95vw' }}
          draggable={false}
          resizable={false}
          closable={false}
          contentClassName="dialog-content dialog-content-custom"
        >
          <div className="browse-icon-scroll">
            <div className="browse-icon-grid">
              {iconNames.map((name: string) => (
                <button
                  type="button"
                  className={`browse-icon-cell ${valueIcon === name ? 'selected' : ''}`}
                  onClick={() => this.selectIcon(name)}
                  aria-selected={valueIcon === name}
                  title={name}
                >
                  <img
                    src={`/res/icons/sketchProjectTypes/${name}.svg`}
                    alt={name}
                    width={56}
                    height={56}
                  />
                  <div className="browse-icon-label">{name}</div>
                </button>
              ))}
            </div>
          </div>
        </Dialog>
      </Dialog>
    );
  }
}

export default NewProgramModal;