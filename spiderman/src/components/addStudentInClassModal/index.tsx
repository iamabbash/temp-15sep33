
import { h } from "preact";
import 'primeicons/primeicons.css';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Toast } from 'primereact/toast';
import SiteStore from "../../models/SiteStore";
import BaseComponent from "../BaseComponent";
import './index.css';


export class AddStudentInClassModal extends BaseComponent {
  private toast: Toast | null = null;

  constructor() {
    super();
    this.state = {
      classInfo: null,
      rows: [{ studentName: '', projectCode: '', uploadResponse: { status: null, msg: "", errType: '', showTooltipCount: 0 } }],
      isDataSaving: false,
      styles: {
        errorInput: {
          borderColor: 'red',
        },
        uploadedFailed: {
          background: 'rgb(255,0,0,0.4)'
        }
      },
      newValidDevices: [],
      studentList: []
    };
  }

  componentDidMount() {
    const { studentData } = this.props;
    if (studentData && studentData.length > 0) {
      const rows = studentData.map(data => ({
        studentName: data["Student ID"],
        projectCode: data["Project Code"],
        uploadResponse: { status: null, msg: "", errType: '', showTooltipCount: 0 }
      }));
      this.setState({ rows });
    }
  }

  // Displays a toast message
  showToast = (summary: string, detail: string, severity: "success" | "info" | "warn" | "error" = "info") => {
    if (this.toast) {
      this.toast.show({ severity, summary, detail, life: 3000 });
    } else {
      console.error("Toast reference is null.");
    }
  };

  handleClose = () => {
    this.props.action([]);
  }

  // Save the details of students (validation now handled by backend API)
  handleOK = (classInfo, classStudentList) => e => {
    e.stopPropagation();
    this.setState({ isDataSaving: true, newValidDevices: [], studentList: classStudentList });

    // Trim the input values
    const rows = [...this.state.rows];
    rows.forEach(element => {
      element.studentName = element.studentName ? element.studentName.toString().trim() : '';
      element.projectCode = element.projectCode ? element.projectCode.toString().trim() : '';
    });

    this.setState({ rows });

    // Call the save function directly - validation will be handled by the API
    this.saveStudent(classInfo);
  };

  // Save student details on the server
  async saveStudent(classInfo) {
    this.setState({ isDataSaving: true });
    let studentRows = this.state.rows;

    // Prepare users array for the new API
    const usersArray = studentRows.map(row => ({
      projectCode: row.projectCode,
      studentName: row.studentName
    }));

    try {
      // Use the new bulk API
      const addStudentRes = await SiteStore.addMultipleUsersInClass(classInfo.class_code, usersArray);

      if (addStudentRes.error) {
        if (addStudentRes.validationErrors) {
          // Handle validation errors (both API and database)
          this.handleValidationErrors(addStudentRes.validationErrors);
        } else {
          // Handle other errors (permission, system errors) - apply to all rows
          studentRows.forEach(element => {
            element.uploadResponse = {
              status: false,
              msg: addStudentRes.message,
              errType: "Invalid",
              showTooltipCount: 0
            };
          });
          this.setState({ rows: studentRows, isDataSaving: false });
        }
      } else {
        // Success - all users added
        studentRows.forEach(element => {
          element.uploadResponse = {
            status: true,
            msg: addStudentRes.message,
            errType: "",
            showTooltipCount: 0
          };
        });
        this.setState({ rows: studentRows });
        this.props.action(this.state.rows);
        this.setState({ isDataSaving: false });
      }
    } catch (error) {
      // Handle any unexpected errors
      studentRows.forEach(element => {
        element.uploadResponse = {
          status: false,
          msg: "An unexpected error occurred",
          errType: "Invalid",
          showTooltipCount: 0
        };
      });
      this.setState({ rows: studentRows, isDataSaving: false });
    }
  }

  // Handle validation errors from the API
  handleValidationErrors(validationErrors) {
    const rows = [...this.state.rows];

    // Reset all responses
    rows.forEach(row => {
      row.uploadResponse = { status: null, msg: "", errType: "", showTooltipCount: 0 };
    });

    // 1. Duplicate codes
    if (validationErrors.duplicate_codes && validationErrors.duplicate_codes.length > 0) {
      validationErrors.duplicate_codes.forEach(error => {
        rows[error.index].uploadResponse = {
          status: false,
          msg: SiteStore.translate("PROJECT_CODE_DUPLICATE_ERROR"),
          errType: "Incorrect",
          showTooltipCount: 0
        };
      });
    }

    // 2. Name errors (empty names)
    if (validationErrors.empty_names && validationErrors.empty_names.length > 0) {
      validationErrors.empty_names.forEach(error => {
        rows[error.index].uploadResponse = {
          status: false,
          msg: SiteStore.translate("STUDENT_ID_EMPTY_ERROR"),
          errType: "Incorrect",
          showTooltipCount: 0
        };
      });
    }

    // 3. Project code errors (empty codes, invalid codes)
    if (validationErrors.empty_codes && validationErrors.empty_codes.length > 0) {
      validationErrors.empty_codes.forEach(error => {
        rows[error.index].uploadResponse = {
          status: false,
          msg: SiteStore.translate("PROJECT_CODE_EMPTY_ERROR"),
          errType: "Incorrect",
          showTooltipCount: 0
        };
      });
    }

    if (validationErrors.invalid_codes && validationErrors.invalid_codes.length > 0) {
      validationErrors.invalid_codes.forEach(error => {
        rows[error.index].uploadResponse = {
          status: false,
          msg: SiteStore.translate("PROJECT_CODE_DIGIT_ERROR"),
          errType: "Incorrect",
          showTooltipCount: 0
        };
      });
    }

    // 4. Database errors (existing codes)
    if (validationErrors.existing_codes && validationErrors.existing_codes.length > 0) {
      validationErrors.existing_codes.forEach(error => {
        rows[error.index].uploadResponse = {
          status: false,
          msg: SiteStore.translate("PROJECT_CODE_EXIST_ERROR"),
          errType: "Incorrect",
          showTooltipCount: 0
        };
      });
    }

    this.setState({ rows: rows, isDataSaving: false });
  }

  // Manage student information of Multiple rows 
  handleChange = idx => async e => {
    const { name, value } = e.target;
    const rows = [...this.state.rows];
    rows[idx][name] = value;
    this.setState({
      rows
    });
  };

  // Multiple Add new row in table to fill student information
  handleAddRow = () => {
    const item = {
      studentName: '',
      projectCode: '',
      uploadResponse: { status: null, msg: "", errType: "", showTooltipCount: 0 }
    };
    this.setState({
      rows: [...this.state.rows, item]
    });
  };

  handleRemoveSpecificRow = (idx) => () => {
    const rows = [...this.state.rows];
    rows.splice(idx, 1);
    this.setState({ rows });
  }

  // validation preview/design for user
  checkUploadStatus = (studentDetails) => {
    if (studentDetails.uploadResponse.status != null) {
      if (studentDetails.uploadResponse.status == false) {
        return this.state.styles.uploadedFailed;
      } else if (studentDetails.uploadResponse.status == true) {
        return null;
      }
    } else {
      return null;
    }
  }

  showPopup = (i) => () => {
    this.state.rows[i].uploadResponse.showTooltipCount = 2;
    this.setState({ rows: this.state.rows });
  }

  mouseOut = (item, i) => () => {
    if (item.uploadResponse.showTooltipCount > 0) {
      --this.state.rows[i].uploadResponse.showTooltipCount;
      this.setState({ rows: this.state.rows });
    }
  }

  render(props: any) {
    const { classInfo, classStudentList } = props;

    const footer = (
      <div className="add-student-footer">
        <div className="add-student-row-count">
          {this.state.rows.length} {SiteStore.translate("ROWS_ADDED")}
        </div>

        <div className="fields button-container">
          <Button
            label={SiteStore.translate("CANCEL")}
            className="cancel-license-btn"
            onClick={this.handleClose}
          />
          <Button
            label={SiteStore.translate("ADD_STUDENT")}
            className="create-license-btn"
            disabled={this.state.rows.length === 0 || this.state.isDataSaving}
            onClick={this.handleOK(classInfo, classStudentList)}
          />
        </div>
      </div>
    );

    return (
      <Dialog
        header={
          <div className="dialog-title">
            <div className="font-bold text-black m-b-5p">
              {SiteStore.translate("ADD_STUDENT_IN_YOUR_CLASS")}
            </div>
            <div className="add-student-class-code">
              {classInfo?.name} ({classInfo?.class_code})
            </div>
          </div>
        }
        footer={footer}
        visible={true}
        onHide={this.handleClose}
        style={{ width: '80vw', maxWidth: '960px' }}
        closable={false}
        draggable={false}
        contentClassName="dialog-content dialog-content-custom"
      >
        <Toast ref={el => this.toast = el} />
        <div className="modal3-body">
          <table className="pure-table pure-table-bordered" id="addStudent_logic" style="width:100%">
            <thead>
              <tr>
                <th>#</th>
                <th>{SiteStore.translate("STUDENT_ID")}</th>
                <th>{SiteStore.translate("PROJECT_CODE")}</th>
                <th className="addStudentTableHeader">
                </th>
              </tr>
            </thead>
            <tbody>
              {this.state.rows.map((item, idx) => (
                <tr id={`addStudent_row_${idx}`} key={idx} style={this.checkUploadStatus(item)}>
                  <td>{idx + 1}</td>
                  <td>
                    <InputText
                      name="studentName"
                      value={item.studentName}
                      onChange={this.handleChange(idx)}
                      placeholder="Enter Student ID"
                      className="p-inputtext-sm input-field-license"
                    />
                  </td>
                  <td>
                    <InputText
                      name="projectCode"
                      value={item.projectCode}
                      onChange={this.handleChange(idx)}
                      placeholder="Enter Project Code"
                      className="p-inputtext-sm input-field-license"
                    />
                  </td>
                  <td>
                    <div className="add-student-action">
                      <i
                        className="pi pi-minus-circle"
                        title="Remove"
                        onClick={this.handleRemoveSpecificRow(idx)}
                      />
                      {(idx === this.state.rows.length - 1 && this.state.rows.length < 30) && (
                        <i
                          className="pi pi-plus-circle"
                          title="Add Row"
                          onClick={this.handleAddRow}
                        />
                      )}
                      {item.uploadResponse.status === true && (
                        <img width={28} src="/res/icons/32/checked-success.png" />
                      )}
                      {item.uploadResponse.status === false && (
                        <i
                          className="pi pi-exclamation-triangle"
                          title="Validation Error"
                          onClick={() =>
                            this.showToast(
                              "Error",
                              `${item.uploadResponse.msg} ${item.uploadResponse.errType === 'Invalid'
                                ? SiteStore.translate("PLEASE_CONTACT_SUPPORT")
                                : SiteStore.translate("PLEASE_CORRECT")
                              }`,
                              "error"
                            )
                          }
                        />
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Dialog>
    );
  }
}

export default AddStudentInClassModal;
