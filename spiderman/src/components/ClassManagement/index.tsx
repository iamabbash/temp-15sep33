import BaseComponent from "../BaseComponent";
import { h, Fragment } from "preact";
import TopBar from "../TopBar";
import DropdownMenu from "../DropdownMenu";
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import * as XLSX from 'xlsx';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Checkbox } from 'primereact/checkbox';
import { RadioButton } from 'primereact/radiobutton';
import SiteModel from "../../models/SiteModel";
import SiteStore from "../../models/SiteStore";
import AddStudentInClassModal from '../addStudentInClassModal';
import SiteConstants from "../../models/SiteConstants";
import { Skeleton } from 'primereact/skeleton';
import { Toast } from 'primereact/toast';
import SideBar from "../SideBar";
import { FilterMatchMode } from 'primereact/api';
import { useEffect, useState } from 'preact/hooks';

const ProgramSource = {
    YOUR_ACCOUNT: 'Your Account',
    CURRICULUM: 'Curriculum',
    COMPUTER: 'Computer'
};

// Get the icon for a given file type
const getFileIcon = (fileName: string) => {
    if (fileName.endsWith('.pdf')) {
        return "/res/icons/24/pdf.png";
    } else if (fileName.endsWith('.pptx')) {
        return "/res/icons/24/pptx.png";
    } else if (fileName.endsWith('.jpeg')) {
        return "/res/icons/24/image.png";
    } else if (fileName.endsWith('.docx')) {
        return "/res/icons/24/docx.png";
    } else if (fileName.endsWith('.xls') || fileName.endsWith('.xlsx')) {
        return "/res/icons/24/xls.png";
    }
    return "/res/icons/24/file.png";
};

// Handling click events to toggle folder state
const FileItem = ({ item, setEmbededUrl, isOpen, toggleFolderOpen, openFolders, level = 0, downloadingFiles, isLastItem, selectedProgram, onProgramSelect }) => {
    const [folderContents, setFolderContents] = useState(item.entries);
    const [loading, setLoading] = useState(true);

    const handleItemClick = async (e) => {
        e.stopPropagation();
        if (item.type === 'folder') {
            toggleFolderOpen(item.id);
            if (!isOpen) {
                setLoading(true);
                const contents = await setEmbededUrl(item.id, item.type);
                setFolderContents(contents);
                setLoading(false);
            }
        } else if (displayItem) {
            setEmbededUrl(item.id, item.type, item.name);
        }
    };

    const iconPath = getFileIcon(item.name);

    const basePadding = 20;
    const paddingLeft = basePadding + 50 * level;
    const rowStyle = {
        display: 'flex',
        alignItems: 'center',
        paddingLeft: `${paddingLeft}px`,
        borderBottom: "none"
    };

    if ((level === 0 && !isOpen) || (isLastItem && !isOpen)) {
        rowStyle.borderBottom = "1px solid #ccc";
    }

    const itemNameStyle = {
        flex: 1,
        marginLeft: '10px',
        marginRight: '10px',
        cursor: 'pointer'
    };

    const displayItem = item.type === 'file' ? item.name.endsWith('.xml') || item.name.endsWith('.py') : true;
    const isCodeFile = item.type === 'file' && (item.name.endsWith('.xml') || item.name.endsWith('.py'));

    useEffect(() => {
        if (item.type === 'folder' && isOpen) {
            if (!folderContents) {
                setLoading(true);
                setEmbededUrl(item.id, item.type).then(contents => {
                    setFolderContents(contents);
                    setLoading(false);
                });
            } else {
                setLoading(false);
            }
        }
    }, [isOpen]);

    return (
        <Fragment>
            {displayItem && (
                <div style={rowStyle}>
                    {!isCodeFile && (
                        <div className="file-thumb">
                            <img src={iconPath} alt="icon" style={{ width: '24px' }} />
                        </div>
                    )}
                    <div className="file-name" style={itemNameStyle}>
                        {item.name.endsWith(".xml") || item.name.endsWith(".py") ? (
                            <RadioButton
                                className="m-r-10p"
                                inputId={item.id}
                                name="selectedProgram"
                                value={item.id}
                                onChange={(e) => onProgramSelect(e.value, item.name)}
                                checked={selectedProgram === item.id}
                            />
                        ) : null}
                        <label className="cursor-pointer" htmlFor={item.id} onClick={handleItemClick}>{item.name}</label>
                    </div>
                </div>
            )}
            {isOpen && item.type === 'folder' && (
                <div>
                    {loading ? (
                        <div style={{ paddingLeft: `${51 + 20 * (level + 1)}px`, color: 'gray' }}>{SiteStore.translate("LOADING")}</div>
                    ) : (
                        folderContents && folderContents.length > 0 ? (
                            folderContents.some(subItem => subItem.name.endsWith('.xml') || subItem.name.endsWith('.py')) ? (
                                folderContents.map((subItem, index, array) => (
                                    <FileItem
                                        key={subItem.id}
                                        item={subItem}
                                        setEmbededUrl={setEmbededUrl}
                                        isOpen={openFolders.includes(subItem.id)}
                                        toggleFolderOpen={toggleFolderOpen}
                                        openFolders={openFolders}
                                        level={level + 1}
                                        downloadingFiles={downloadingFiles}
                                        isLastItem={index === array.length - 1}
                                        selectedProgram={selectedProgram}
                                        onProgramSelect={onProgramSelect}
                                    />
                                ))
                            ) : (
                                <div style={{ paddingLeft: `${51 + 20 * (level + 1)}px`, color: 'gray' }}>{SiteStore.translate("NO_FILES_AVAILABLE_CURRIUCULUM")}</div>
                            )
                        ) : (
                            <div style={{ paddingLeft: `${51 + 20 * (level + 1)}px`, color: 'gray' }}>{SiteStore.translate("NO_FILES_AVAILABLE_CURRIUCULUM")}</div>
                        )
                    )}
                </div>
            )}
        </Fragment>
    );
};

export class ClassManagement extends BaseComponent {
    selectedFileId = null;
    private toast: Toast | null = null;

    constructor(props) {
        super();
        this.state = {
            ...this.state,
            bulkAddDialogVisible: false,
            dialogVisible: false,
            editName: '',
            editProjectCode: '',
            currentStudent: null,
            uploadProgramDialogVisible: false,
            selectedStudents: [],
            programSource: '',
            programDialogVisible: false,
            programsList: [],
            selectedProgramName: '',
            includeMyAccount: false,
            userdata: '',
            class_info: props.classInfo,
            curriculumList: [],
            selectedCurriculum: null,
            openFolders: [],
            selectedItems: [],
            selectedProgramId: '',
            fileList: [],
            selectedFileUrl: '',
            selectedFileName: '',
            isDialogVisible: false,
            downloadingFiles: {},
            editableProgramName: '',
            editableProgramNameError: '',
            selectedLocalProgram: '',
            selectedFileContent: null,
            isLoading: false,
            selectedProgram: null,
            timeoutDuration: props.classInfo.login_timer,
            tempTimeoutDuration: props.classInfo.login_timer,
            timeOutDialog: false,
            editDialogVisible: false,
            showFullHeaderName: false,
            filters: {
                'global': { value: null, matchMode: FilterMatchMode.CONTAINS },
                'name': { value: null, matchMode: FilterMatchMode.CONTAINS },
                'project_code': { value: null, matchMode: FilterMatchMode.CONTAINS },
            },
            globalFilterValue: '',
            loading: true
        };
        SiteModel.state.tab = document.location.hash.split("#")[1] || SiteModel.state.tab;

        function pullState() {
            return { "page": SiteModel.state.page };
        }

        this.state = pullState();
        SiteModel.listen(this, SiteModel.EvtPageNavigation, () => this.setState(pullState));
        SiteStore.initialFetch();

        this.openEditDialogForStudent = this.openEditDialogForStudent.bind(this);
        this.studentActionRow = this.studentActionRow.bind(this);
        this.handleUploadClick = this.handleUploadClick.bind(this);
        this.handleCheckboxChange = this.handleCheckboxChange.bind(this);
        this.handleSelectProgram = this.handleSelectProgram.bind(this);
        this.submitProgramSelection = this.submitProgramSelection.bind(this);
        this.toggleFolderOpen = this.toggleFolderOpen.bind(this);
        this.resetOpenFolders = this.resetOpenFolders.bind(this);
        this.handleLocalFileSelect = this.handleLocalFileSelect.bind(this);
        this.setEmbededUrl = this.setEmbededUrl.bind(this);
        this.fetchFileList = this.fetchFileList.bind(this);

        this.state = {
            dialogOpen: false
        }
    }

    // Fetches and updates user info on component mount
    componentDidMount() {
        this.fetchUpdatedUserInfo();
        this.setState({
            timeoutDuration: this.props.classInfo.login_timer
        });
    }

    componentDidUpdate(prevProps) {
        if (prevProps.classInfo.login_timer !== this.props.classInfo.login_timer) {
            this.setState({
                timeoutDuration: this.props.classInfo.login_timer
            });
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

    // Opens the edit dialog for a selected student
    openEditDialogForStudent = (student) => {
        this.openEditDialog(student);
    }

    // Toggles visibility of the import students dialog
    toggleBulkAddDialog = () => {
        this.setState(prevState => ({ bulkAddDialogVisible: !prevState.bulkAddDialogVisible }));
    }

    // Toggles visibility of the upload program dialog
    handleUploadClick = () => {
        this.setState(prevState => ({ uploadProgramDialogVisible: !prevState.uploadProgramDialogVisible }));
    };

    // Opens the edit dialog with the selected student's information
    openEditDialog = (student) => {
        this.setState({
            dialogVisible: true,
            editName: student.name || '',
            editProjectCode: student.login_username || '',
            currentStudent: student,
        });
    }

    handleTimeoutChange = (e) => {
        this.setState({ tempTimeoutDuration: e.value });
    };

    // Resets the upload dialog to its initial state
    resetUploadDailog = () => {
        this.setState({
            uploadProgramDialogVisible: false,
            programSource: '',
            selectedStudents: '',
            selectedProgramName: '',
            includeMyAccount: '',
            selectedProgramId: '',
            editableProgramName: '',
            editableProgramNameError: '',
            selectedLocalProgram: '',
            selectedFileContent: null,
            selectedProgram: null
        })
    }

    // Method to reset open folders
    resetOpenFolders() {
        this.setState({ openFolders: [] });
    }

    // Resets the program selection dialog to its initial state
    resetProgramDailog = () => {
        this.resetOpenFolders();
        this.setState({
            selectedProgramName: '',
            selectedProgramId: '',
            programDialogVisible: false,
            editableProgramName: '',
            editableProgramNameError: '',
            selectedLocalProgram: '',
            selectedFileContent: null,
            selectedProgram: null
        })
    }

    // Handles changes in the name input field
    onNameChange = (e) => {
        this.setState({ editName: e.target.value });
    }

    // Handles changes in the project code input field
    onProjectCodeChange = (e) => {
        this.setState({ editProjectCode: e.target.value });
    }

    // Submits the changes made in the edit student dialog
    submitEdit = () => {
        const { currentStudent, editName, editProjectCode } = this.state;

        if (!editName.trim()) {
            this.showToast("Error", SiteStore.translate("ID_PROJECT_MISSING"), "error");
            return;
        }

        const isProjectCodeUsed = this.props.roster.some(student => student.login_username === editProjectCode && student.login_id !== currentStudent.login_id);
        if (isProjectCodeUsed) {
            this.showToast("Error", SiteStore.translate("PROJECT_CODE_EXIST_ERROR"), "error");
            return;
        }

        // Proceed with renaming the student if the project code is unique
        SiteStore.renameStudent(currentStudent.login_id, editName, editProjectCode, this.showToast, (response) => {
            if (!response.error) {
                this.setState({ dialogVisible: false });
                SiteStore.openSwalOkPopup(SiteStore.translate("STUDENT_UPDATE_SUCCESS"), "success")
                    .then(() => {
                        window.location.reload();
                    });
            } else {
                console.error('Failed to update student', response);
            }
        });
    };

    // Closes the edit dialog without saving changes
    cancelEdit = () => {
        this.setState({ dialogVisible: false });
    }

    // Handles downloading the student import template
    handleDownloadTemplate = () => {
        window.location.href = '/res/excels/Import Students Template.xlsx';
    };

    // Submits the selected program for uploading
    submitProgramSelection = () => {
        const { programSource, selectedProgramId, selectedProgram, selectedFileContent } = this.state;

        if (programSource === ProgramSource.CURRICULUM && selectedProgram) {
            // Fetch file content and proceed if selectedProgram is set
            SiteStore.getDownloadFileUrl(selectedProgram, "classId", "action", "name", (downloadUrl) => {
                fetch(downloadUrl)
                    .then(response => response.text())
                    .then(content => {
                        this.setState({ selectedFileContent: content, programDialogVisible: false });
                    })
                    .catch(error => console.error("Failed to fetch file content", error));
            });
        } else if (programSource === ProgramSource.YOUR_ACCOUNT && selectedProgramId) {
            // Handle YOUR_ACCOUNT program selection
            const selectedProgram = this.state.programsList.find(program => program._id === selectedProgramId);
            if (selectedProgram) {
                this.setState({
                    programDialogVisible: false,
                    selectedProgramName: selectedProgram.name,
                    editableProgramName: selectedProgram.name,
                });
            } else {
                this.showToast("Error", SiteStore.translate("SELECT_PROGRAM"), "error");
            }
        } else {
            this.showToast("Error", SiteStore.translate("SELECT_PROGRAM"), "error");
        }
    };


    // capture add student button events (after save the student details on server).
    addStudentSaveClick = (studentRows: any = []) => {
        if (studentRows.length > 0) {
            if (studentRows.length > 0) {
                this.setState({ dialogOpen: false });
                SiteStore.swalInputPopup(
                    SiteStore.translate("STUDENT_ADDED_SUCCESS"),
                    "",
                    SiteConstants.swalIcons.success,
                    "",
                    false,
                    SiteStore.translate("OK"),
                    "",
                    () => {
                        window.location.reload();
                    }, "");
            }
        } else {
            window.location.reload();
        }
    }

    // Handles changes in the file input for student import
    handleFileInputChange = (event: Event) => {
        const target = event.target as HTMLInputElement;
        if (!target.files || target.files.length === 0) {
            return;
        }

        const file = target.files[0];
        const reader = new FileReader();

        reader.onload = (e: any) => {
            const data = e.target.result;
            const workbook = XLSX.read(data, { type: 'binary' });
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            const json: any = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

            if (json.length > 0 && json[0].includes('Student ID') && json[0].includes('Project Code') && json[0].length === 2) {
                const jsonData: any = XLSX.utils.sheet_to_json(worksheet);
                const isValidRowCount = jsonData.length <= 30;

                if (isValidRowCount) {
                    this.toggleBulkAddDialog();
                    this.setState({
                        dialogOpen: true,
                        studentData: jsonData,
                    });
                } else {
                    this.showToast("Error", SiteStore.translate("FILE_UPLOAD_LIMIT_ROWS"), "error");
                }
            } else {
                this.showToast("Error", SiteStore.translate("MISSING_NAME_PROJECT"), "error");
            }
            target.value = '';
        };

        reader.readAsBinaryString(file);
    };

    // Handles selection changes in the student selection DataTable
    handleSelectionChange = (e) => {
        this.setState({ selectedStudents: e.value });
    };

    // Handles the selection of a local file for uploading a program
    handleLocalFileSelect = (event) => {
        const file = event.target.files[0];
        if (!file) {
        return;
        }
        if (!file.name.endsWith('.xml') && !file.name.endsWith('.py')) {
            this.showToast("Error", SiteStore.translate("Invalid file type"), "error");
            return;
        }
        const reader = new FileReader();
        reader.onload = (e) => {
            const fileContent = e.target?.result ?? '';
            const fileName = file.name.split('.').slice(0, -1).join('.');
            this.setState({
                selectedLocalProgram: file,
                editableProgramName: fileName,
                selectedFileContent: fileContent
            });
        };
        reader.readAsText(file);
    };

    // Triggers the selection of a program to upload
    handleSelectProgram = () => {
        this.setState({
            selectedProgramName: '',
            selectedProgramId: '',
            editableProgramName: '',
            editableProgramNameError: '',
            selectedLocalProgram: '',
            selectedFileContent: null,
            selectedProgram: null
        });

        switch (this.state.programSource) {
            case ProgramSource.YOUR_ACCOUNT:
                const sketches = SiteStore.getDataPrograms();
                const filteredSketches = sketches.filter((entry) => entry.project_type === this.props.classInfo.project_name);
                this.setState({
                    programsList: filteredSketches,
                    programDialogVisible: true,
                });
                break;
            case ProgramSource.CURRICULUM:
                this.fetchFileList();
                this.setState({
                    programsList: '',
                    programDialogVisible: true,
                    selectedProgram: null,
                    selectedFileContent: null
                });
                break;
            case ProgramSource.COMPUTER:
                this.setState({
                    selectedLocalProgram: '',
                    selectedFileContent: null,
                });
                const fileInput = document.createElement('input');
                fileInput.type = 'file';
                fileInput.accept = '.xml, .py';
                fileInput.style.display = 'none';
                fileInput.onchange = this.handleLocalFileSelect;
                document.body.appendChild(fileInput);
                fileInput.click();
                fileInput.remove();
                break;
            default:
                break;
        }
    };

    isProgramSelected = () => {
        const { programSource, selectedProgramId, selectedProgram, selectedLocalProgram } = this.state;

        if (programSource === ProgramSource.YOUR_ACCOUNT && selectedProgramId) {
            return true;
        }
        if (programSource === ProgramSource.CURRICULUM && selectedProgram) { // Use selectedProgram for CURRICULUM
            return true;
        }
        if (programSource === ProgramSource.COMPUTER && selectedLocalProgram) {
            return true;
        }
        return false;
    };


    // Validates the input name for the program being uploaded
    validateEditableProgramName = () => {
        const { editableProgramName, selectedLocalProgram, programSource, selectedProgram } = this.state;

        if (programSource === ProgramSource.YOUR_ACCOUNT && !editableProgramName.trim()) {
            this.setState({ editableProgramNameError: SiteStore.translate("PROGRAM_NAME_EMPTY_MSG") });
            return false;
        }

        if (programSource === ProgramSource.COMPUTER && (!editableProgramName.trim() || !selectedLocalProgram)) {
            this.setState({ editableProgramNameError: SiteStore.translate("PROGRAM_NAME_EMPTY_MSG") });
            return false;
        }

        if (programSource === ProgramSource.CURRICULUM && (!editableProgramName.trim() || !selectedProgram)) {
            this.setState({ editableProgramNameError: SiteStore.translate("PROGRAM_NAME_EMPTY_MSG") });
            return false;
        }

        this.setState({ editableProgramNameError: '' });
        return true;
    };

    // Toggles the selected program source 
    handleCheckboxChange(event) {
        const { value } = event.target;
        this.setState(prevState => ({
            programSource: prevState.programSource === value ? '' : value,
            selectedProgramName: '',
            selectedProgramId: '',
            editableProgramName: '',
            selectedLocalProgram: '',
            editableProgramNameError: ''

        }));
    }

    // Handles changes in the selected curriculum item
    handleCurriculumItemCheckboxChange = (itemId, isChecked) => {
        this.setState(prevState => ({
            selectedItems: isChecked
                ? [...prevState.selectedItems, itemId]
                : prevState.selectedItems.filter(id => id !== itemId),
        }));
    };

    // Handles changes in the "Include My Account" checkbox
    handleMyAccountCheckboxChange = (event) => {
        this.setState({ includeMyAccount: event.target.checked });
    };

    // Fetches updated user information
    fetchUpdatedUserInfo = () => {
        const userData = SiteStore.getDataUser();
        this.setState({
            userdata: userData
        });
    }

    // Shares the selected program with students
    shareSelectedProgramWithStudents = () => {
        const { project_name } = this.props.classInfo;
        const {
            selectedStudents,
            includeMyAccount,
            userdata,
            editableProgramName,
            selectedProgramId,
            programsList,
            programSource,
            selectedFileContent
        } = this.state;

        if (!this.validateEditableProgramName()) {
            return;
        }

        const userIds = Array.isArray(selectedStudents) ? selectedStudents.map(student => student.login_id) : [];

        if (includeMyAccount) {
            userIds.push(userdata.user_id);
        }

        let contentToShare = "";
        let programType = "";

        switch (programSource) {
            case ProgramSource.YOUR_ACCOUNT:
                const selectedProgram = programsList.find(program => program._id === selectedProgramId);
                if (!selectedProgram) {
                    this.showToast("Error", SiteStore.translate("SELECT_PROGRAM"), "error");
                    return;
                }
                contentToShare = selectedProgram.program;
                programType = selectedProgram.project_type;
                if (programType !== this.props.classInfo.project_name) {
                    this.showToast("Error", SiteStore.translate("PROGRAM_INCOMPATIBLE"), "error");
                    return;
                }
                break;
            case ProgramSource.CURRICULUM:
                if (!selectedFileContent) {
                    this.showToast("Error", SiteStore.translate("NO_CONTENT"), "error");
                    return;
                }
                contentToShare = selectedFileContent;
                programType = project_name
                break;
            case ProgramSource.COMPUTER:
                if (!selectedFileContent) {
                    this.showToast("Error", SiteStore.translate("NO_CONTENT"), "error");
                    return;
                }
                contentToShare = selectedFileContent;
                programType = project_name
                break;
            default:
                this.showToast("Error", SiteStore.translate("SELECT_PROGRAM_SOURCE"), "error");
                return;
        }

        // Share the content
        SiteStore.shareSketches(userIds, editableProgramName, programType, contentToShare, this.showToast)
            .then(() => {
                this.resetUploadDailog();
            })
            .catch(error => {
                console.error('Failed to share the program:', error);
            });
    };

    // Fetches the list of files from the curriculum
    fetchFileList() {
        const { teacher_class_id } = this.props.classInfo;
        this.setState({ isLoading: true });
        SiteStore.getAllCurriculum(teacher_class_id, (curriculumList) => {
            if (curriculumList && curriculumList.entries && curriculumList.entries.length > 0) {
                this.setState({ fileList: curriculumList.entries, isLoading: false });
            } else {
                this.setState({ fileList: [], isLoading: false });
            }
        });
    }

    // Toggles the open state of a folder in the file list
    toggleFolderOpen(folderId) {
        this.setState(prevState => {
            let newOpenFolders = [...(prevState.openFolders || [])];
            if (newOpenFolders.indexOf(folderId) !== -1) {
                newOpenFolders = newOpenFolders.filter(id => id !== folderId);
            } else {
                newOpenFolders.push(folderId);
            }

            const updatedFileList = prevState.fileList.map(item => {
                if (item.id === folderId) {
                    return { ...item, isOpen: !item.isOpen };
                } else if (item.entries) {
                    // Update isOpen for nested folders
                    const updatedEntries = item.entries.map(entry => {
                        if (entry.id === folderId) {
                            return { ...entry, isOpen: !entry.isOpen };
                        }
                        return entry;
                    });
                    return { ...item, entries: updatedEntries };
                }
                return item;
            });

            return { openFolders: newOpenFolders, fileList: updatedFileList };
        });
    }

    // Selects a program from the list
    onProgramSelect = (selectedProgramId, selectedFileName) => {
        const fileName = selectedFileName.split('.').slice(0, -1).join('.');
        this.setState({
            selectedProgram: selectedProgramId,
            editableProgramName: fileName,
            selectedFileId: selectedProgramId // Set selectedFileId here for CURRICULUM option
        });
    };

    // Handles the selection of a file or folder item
    handleItemSelect = (item) => {
        if (item.type === 'folder') {
            if (!this.state.openFolders.includes(item.id)) {
                this.setEmbededUrl(item.id, item.type);
            }
            this.toggleFolderOpen(item.id);
        } else {
            this.setEmbededUrl(item.id, item.type);
        }
    };

    // Function to set the URL of an embedded file or folder
    setEmbededUrl(id, type, fileName = '') {
        return new Promise((resolve, reject) => {
            if (type === 'file') {
                SiteStore.getEmbededList(id, "classId", "action", "name", (resp) => {
                    this.setState({
                        selectedFileUrl: resp,
                        selectedFileName: fileName,
                        isDialogVisible: true
                    });
                    resolve(resp);
                });
            } else {
                SiteStore.getFolderList(id, (resp) => {
                    if (resp && resp.data && resp.data.entries) {
                        this.setState(prevState => {
                            const updatedFileList = this.updateFileListWithEntries(prevState.fileList, id, resp.data.entries);
                            return { fileList: updatedFileList };
                        });
                        resolve(resp.data.entries);
                    } else {
                        resolve([]);
                    }
                });
            }
        });
    }

    // Update the fileList with new entries for a specific folder
    updateFileListWithEntries(fileList, folderId, newEntries) {
        return fileList.map(item => {
            if (item.id === folderId) {
                return { ...item, entries: newEntries };
            } else if (item.entries) {
                const updatedEntries = this.updateFileListWithEntries(item.entries, folderId, newEntries);
                return { ...item, entries: updatedEntries };
            }
            return item;
        });
    }

    // Renders loading skeletons for the file/folder list
    renderSkeleton() {
        return (
            <Fragment>
                <div className="file-list-header-skeleton">
                    <Skeleton shape="rectangle" width="60%" height="1.5rem" />
                    <Skeleton shape="rectangle" width="30%" height="1.5rem" />
                </div>
                {[...Array(5)].map((_, index) => (
                    <div key={index} className="file-item-skeleton">
                        <Skeleton shape="rectangle" width="60%" height="1.5rem" />
                        <Skeleton shape="rectangle" width="30%" height="1.5rem" />
                    </div>
                ))}
            </Fragment>
        );
    }

    // Renders the file and folder list UI
    renderFileFolderList() {
        const { fileList, openFolders, downloadingFiles, isLoading } = this.state;

        if (isLoading) {
            return <div className="skeleton-loading">{this.renderSkeleton()}</div>;
        }

        if (fileList && fileList.length === 0) {
            return <div>No curriculum available.</div>;
        }

        return (
            <div>
                {(fileList ? fileList : []).map((item, index) => (
                    <FileItem
                        key={item.id}
                        item={item}
                        setEmbededUrl={this.setEmbededUrl}
                        isOpen={(this.state.openFolders || []).indexOf(item.id) !== -1}
                        toggleFolderOpen={this.toggleFolderOpen}
                        openFolders={openFolders}
                        downloadingFiles={downloadingFiles}
                        isLastItem={index === fileList.length - 1}
                        selectedProgram={this.state.selectedProgram}
                        onProgramSelect={this.onProgramSelect}
                    />
                ))}
            </div>
        );
    }

    openTimeoutDialog = (event) => {
        event.stopPropagation();
        this.setState({
            timeOutDialog: true,
            tempTimeoutDuration: this.state.timeoutDuration
        });
    };

    closeTimeoutDialog = () => {
        this.setState({ timeOutDialog: false, tempTimeoutDuration: this.state.timeoutDuration });
    };

    openEditTimeDialog = (student, event) => {
        event.stopPropagation();
        this.setState({
            editDialogVisible: true,
            currentStudent: student,
            editName: student.name || '',
            editProjectCode: student.login_username || ''
        });
    };

    renderDialogFooter = () => {
        return (
            <div className="dialog-footer">
                <Button label="Cancel" onClick={this.closeTimeoutDialog} className="cancel-license-btn" />
                <Button label="Edit Time" onClick={this.submitTimeout} className="create-license-btn" />
            </div>
        );
    };

    submitTimeout = () => {
        const { tempTimeoutDuration } = this.state;
        const { teacher_class_id } = this.props.classInfo;
        if (isNaN(tempTimeoutDuration) || tempTimeoutDuration === null) {
            this.showToast("Error", "Invalid timeout value. Please select a valid duration.", "error");
            return;
        }

        SiteStore.updateLoginTimer(teacher_class_id, tempTimeoutDuration, (response) => {
            if (!response.error) {
                this.showToast("Success", "Login timer updated successfully.", "success");
                this.setState({
                    timeoutDuration: tempTimeoutDuration,
                    timeOutDialog: false
                });
            } else {
                this.showToast("Error", response.message, "error");
            }
        });
    };

    toggleHeaderNameDisplay = () => {
        this.setState((prevState) => ({
            showFullHeaderName: !prevState.showFullHeaderName
        }));
    };

    // Renders the component UI
    public render(props) {
        let classInfo = props.classInfo;
        let roster = props.roster;
        let code = classInfo.class_code;
        let dialog;
        if (this.state.dialogOpen) {
            dialog = <AddStudentInClassModal classInfo={classInfo} classStudentList={roster} studentData={this.state.studentData} action={this.addStudentSaveClick} />;
        }

        const header = (
            <Fragment>
                <h5>{SiteStore.translate("EDIT_STUDENT")}</h5>
                <hr className="separator-horizontal m-t-20p" />
            </Fragment>
        );

        const dialogFooter = (
            <Fragment>
                <hr className="separator-horizontal" />
                <div className="fields button-container">
                    <Button label={SiteStore.translate("CANCEL")} className="cancel-license-btn"
                        onClick={this.cancelEdit} />
                    <Button label={SiteStore.translate("Save")} className="create-license-btn" onClick={this.submitEdit} />
                </div>
            </Fragment>
        );

        const headerUploadFile = (
            <Fragment>
                <h5 className="text-center">{SiteStore.translate("UPLOAD_PROGRAM_HEADER")} ({classInfo.name}) <br /> {SiteStore.translate("CLASS_CODE")}: {classInfo.class_code}</h5>
            </Fragment>
        );

        const uploadFileFooter = (
            <Fragment>
                <hr className="separator-horizontal" />
                <div className="fields button-container">
                    <Button label={SiteStore.translate("CANCEL")} className="cancel-license-btn"
                        onClick={this.resetUploadDailog} />
                    <Button label={SiteStore.translate("Upload")} className="create-license-btn" onClick={this.shareSelectedProgramWithStudents} disabled={!((Array.isArray(this.state.selectedStudents) && this.state.selectedStudents.length > 0) || this.state.includeMyAccount) || !this.state.editableProgramName} />
                </div>
            </Fragment>
        );

        const showSelectButton = (this.state.programSource === ProgramSource.YOUR_ACCOUNT && this.state.programsList && this.state.programsList.length > 0) ||
            (this.state.programSource === ProgramSource.CURRICULUM && this.state.fileList && this.state.fileList.length > 0);

        const programFooter = (
            <Fragment>
                <hr className="separator-horizontal" />
                <div className="fields button-container">
                    <Button label={SiteStore.translate("CANCEL")} className="cancel-license-btn"
                        onClick={this.resetProgramDailog} />
                    {showSelectButton && <Button className="create-license-btn" label="Select" onClick={this.submitProgramSelection} />}
                </div>
            </Fragment>
        );

        const programHeader = (
            <Fragment>
                <h5>Select a Program</h5>
                <hr className="separator-horizontal m-t-20p" />
            </Fragment>
        );

        const programDialog = (
            <Dialog header={programHeader} footer={programFooter} visible={this.state.programDialogVisible} style={{ width: '50vw' }} onHide={this.resetProgramDailog}
                draggable={false} closable={false} contentClassName="dialog-content dialog-content-custom">
                <div className="dialogContentStyle">
                    {this.state.programSource === ProgramSource.YOUR_ACCOUNT && (!this.state.programsList || this.state.programsList.length === 0) && (
                        <p>No program available.</p>
                    )}
                    {this.state.programSource === ProgramSource.YOUR_ACCOUNT && this.state.programsList && this.state.programsList.length > 0 && (
                        this.state.programsList.map(program => (
                            <div key={program._id} className="m-b-10p">
                                <RadioButton
                                    inputId={program._id}
                                    name="selectedProgram"
                                    value={program._id}
                                    onChange={(e) => this.setState({ selectedProgramId: e.value })}
                                    checked={this.state.selectedProgramId === program._id}
                                />
                                <label htmlFor={program._id} className="p-radiobutton-label m-l-10p">{program.name}</label>
                            </div>
                        ))
                    )}
                    <div>
                        {this.state.programSource === ProgramSource.CURRICULUM && (
                            this.renderFileFolderList()
                        )}
                    </div>
                </div>
            </Dialog>
        );

        const leftSectionStyle = {
            flex: '60%',
            overflowY: 'auto',
            maxHeight: '350px'
        };

        const rightSectionStyle = {
            padding: "20px",
            height: "350px",
            border: "1px solid #ccc",
            borderRadius: "4px"
        };

        <input
            type="file"
            id="localFileInput"
            accept=".xml, .py"
            className="incorrect-register-hidden"
            onChange={this.handleLocalFileSelect}
        />

        const tableHeader = (classInfo) => {
            return (
                <div className="tools-heading">
                    <div className="header-left">
                        <h3 className="text-left m-b-10p">
                            <span>{SiteStore.translate("CLASS")} - </span>
                            <span
                                className={`class-name ${this.state.showFullHeaderName ? 'show-full' : 'truncate'}`}
                                onClick={this.toggleHeaderNameDisplay}
                            >
                                {props.classInfo.name}
                            </span>
                        </h3>
                        <span className="grey">Project Type - {classInfo.project_name}</span>
                    </div>
                    {!classInfo.expired &&
                        <div className="header-right">
                            <button className="createBtn" onClick={this.addStudentOpenModal.bind(this, classInfo)}>
                                {SiteStore.translate("ADD_STUDENT")}
                                <img src="/res/icons/50/add_general.svg" alt="Add Student" />
                            </button>
                            <button className="createBtn" onClick={this.toggleBulkAddDialog}>
                                {SiteStore.translate("IMPORT_STUDENTS")}
                                <img src="/res/icons/50/import.svg" alt="Import Student" />
                            </button>
                            <button className="createBtn" onClick={this.handleUploadClick}>
                                {SiteStore.translate("UPLOAD_PROGRAM")}
                                <img src="/res/icons/50/upload.svg" alt="Upload Program" />
                            </button>
                        </div>
                    }
                </div>
            );
        }

        const currentPageReportTranslated = `${SiteStore.translate("SHOWING")} {first} ${SiteStore.translate("TO")} {last} ${SiteStore.translate("OF")} {totalRecords} ${SiteStore.translate("ENTRIES")}`;

        const handleStudentClick = (student) => {
            const studentImpersonateUrl = `/${student.login_id}/dashboard`;
            window.open(studentImpersonateUrl, '_blank');
        }

        return (
            <div>
                <TopBar selectedMenuItem={SiteModel.pageNames.students} backOnly={true} />
                <DropdownMenu />
                <SideBar selectedMenuItem={SiteModel.pageNames.students} classId={props.classInfo.teacher_class_id} />
                <div className="main-area">
                    {/* Add student in class popup */}
                    {dialog}
                    <div className="tool-container">
                        {/* Student list table */}
                        {tableHeader(classInfo)}
                        <hr className="separator-horizontal"></hr>
                        <DataTable value={roster} paginator className="p-datatable-students" style={{alignSelf:'center', width: '100%', border: "0px"}}
                            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown" rowsPerPageOptions={[10, 25, 50, 100]} rows={25}
                            dataKey="login_username" rowHover scrollHeight="500px" scrollable showGridlines stripedRows removableSort
                            filters={this.state.filters} filterDisplay="row" loading={this.state.loading} responsiveLayout="scroll" size="small"
                            globalFilterFields={['name', 'project_code']} emptyMessage={SiteStore.translate("NO_STUDENTS_FOUND")}
                            currentPageReportTemplate={currentPageReportTranslated}>

                            <Column field="name" header={SiteStore.translate("STUDENT_ID")} sortable filter filterPlaceholder={SiteStore.translate("SEARCH")} headerClassName="custom-header-bg" style={{ minWidth: '12rem' }}
                                body={(rowData) => (
                                    <span title={SiteStore.translate("IMPERSONATE_STUDENT")} className="link" onClick={() => handleStudentClick(rowData)}>
                                        {rowData.name}
                                    </span>
                                )}
                            />
                            <Column field="login_username" header={SiteStore.translate("PROJECT_CODE")} sortable filter filterPlaceholder={SiteStore.translate("SEARCH")} headerClassName="custom-header-bg" style={{ minWidth: '12rem' }} />
                            {!classInfo.expired &&
                                <Column field="actions" header={SiteStore.translate("ACTIONS")} body={this.studentActionRow} headerClassName="custom-header-bg" style={{ minWidth: '15rem' }} />
                            }
                        </DataTable>
                    </div>
                </div>
                <Dialog
                    header={header}
                    footer={dialogFooter}
                    visible={this.state.dialogVisible}
                    style={{ width: "25vw", minWidth: "550px" }}
                    onHide={this.cancelEdit}
                    draggable={false}
                    resizable={false}
                    closable={false}
                    contentClassName="dialog-content dialog-content-custom">
                    <div className="fields">
                        <label>{SiteStore.translate("STUDENT_ID")}:<span className="required-star">*</span></label>
                        <InputText id="name" value={this.state.editName} onChange={this.onNameChange} className="input-field-license" placeholder={SiteStore.translate("ENTER_STUDENT_ID")} />
                    </div>

                    <div className="fields">
                        <label>{SiteStore.translate("PROJECT_CODE")}:<span className="required-star">*</span></label>
                        <InputText id="projectCode" value={this.state.editProjectCode} onChange={this.onProjectCodeChange} className="input-field-license" placeholder={SiteStore.translate("ENTER_PROJECT_CODE")} />
                    </div>
                </Dialog>
                <Dialog
                    header={SiteStore.translate("IMPORT_STUDENTS")}
                    visible={this.state.bulkAddDialogVisible}
                    onHide={this.toggleBulkAddDialog}
                    draggable={false}
                    style={{ width: '70vw', minWidth: "750px", height: '60vh' }}
                >
                    <div>
                        <p className="upload-note">{SiteStore.translate("MAX_STUDENT_LIMIT")}</p>
                        <div className="dialog-grid">
                            <div className="dialog-column">
                                <label className="cursor-pointer text-center">
                                    <img width={100} onClick={this.handleDownloadTemplate} src="/res/icons/48/file-down.svg" /> <h3>Download Template</h3>
                                </label>
                            </div>
                            <div className="dialog-column">
                                <input
                                    type="file"
                                    id="fileUpload"
                                    name="fileUpload"
                                    accept=".xlsx"
                                    onChange={this.handleFileInputChange}
                                    className="incorrect-register-hidden"
                                />
                                <label htmlFor="fileUpload" className="cursor-pointer text-center">
                                    <img width={100} src="/res/icons/48/file-up.svg" /> <h3>Upload Template</h3>

                                </label>
                            </div>
                        </div>
                    </div>
                </Dialog>

                <Dialog
                    header={headerUploadFile}
                    visible={this.state.uploadProgramDialogVisible}
                    footer={uploadFileFooter}
                    style={{ width: '90vw' }}
                    onHide={this.resetUploadDailog}
                    draggable={false}
                    resizable={false}
                    closable={false}
                    contentClassName="dialog-content dialog-content-custom">

                    <div className="share-program-container">
                        <div className="student-list-container">
                            <div className="m-b-10p">
                                <p className="text-left">{SiteStore.translate("SELECT_STUDENTS_LIST")}</p>
                            </div>
                            <div style={leftSectionStyle}>
                                <DataTable className="p-datatable-student-program-share full-width" value={roster} selectionMode="multiple" selection={this.state.selectedStudents} onSelectionChange={e => this.setState({ selectedStudents: e.value })} dataKey="login_id" scrollable scrollHeight="flex" responsiveLayout="scroll" size="small">
                                    <Column selectionMode="multiple" headerStyle={{ width: '3em' }}></Column>
                                    <Column field="name" header={SiteStore.translate("STUDENT_ID")} sortable></Column>
                                    <Column field="login_username" header={SiteStore.translate("PROJECT_CODE")} sortable></Column>
                                </DataTable>
                            </div>
                            <div className="student-checkboxes">
                                <Checkbox inputId="myAccountCheckbox"
                                    onChange={this.handleMyAccountCheckboxChange}
                                    checked={this.state.includeMyAccount} />
                                <label htmlFor="myAccountCheckbox" className="m-l-10p">{SiteStore.translate("SELECT_MY_ACCOUNT")}</label>
                            </div>
                        </div>

                        <div className="upload-section-container">
                            <div className="m-b-10p">
                                <p className="text-left">{SiteStore.translate("SELECT_FROM")}</p>
                            </div>
                            <div style={rightSectionStyle}>
                                <ul style={{ listStyleType: 'none', padding: 0 }}>
                                    <li className="m-b-20p">
                                        <RadioButton inputId="yourAccount" name="programSource" value={ProgramSource.YOUR_ACCOUNT} onChange={this.handleCheckboxChange} checked={this.state.programSource === ProgramSource.YOUR_ACCOUNT} />
                                        <label htmlFor="yourAccount" className="p-checkbox-label m-l-10p" >{SiteStore.translate("YOUR_ACCOUNT")}</label>
                                    </li>
                                    <li className="m-b-20p">
                                        <RadioButton inputId="curriculum" name="programSource" value={ProgramSource.CURRICULUM} onChange={this.handleCheckboxChange} checked={this.state.programSource === ProgramSource.CURRICULUM} />
                                        <label htmlFor="curriculum" className="p-checkbox-label m-l-10p">{SiteStore.translate("CURRICULUM")}</label>
                                    </li>
                                    <li className="m-b-20p">
                                        <RadioButton inputId="computer" name="programSource" value={ProgramSource.COMPUTER} onChange={this.handleCheckboxChange} checked={this.state.programSource === ProgramSource.COMPUTER} />
                                        <label htmlFor="computer" className="p-checkbox-label m-l-10p" >{SiteStore.translate("COMPUTER")}</label>
                                    </li>
                                </ul>
                                <div style={{ display: 'flex', alignItems: 'center', marginTop: '20px' }}>
                                    <Button label="Select Program" className="create-license-btn" onClick={this.handleSelectProgram} disabled={!this.state.programSource} style={{ marginRight: '20px', height: '40px' }} />
                                    <input
                                        type="text"
                                        id="editableProgramName"
                                        value={this.state.editableProgramName}
                                        onChange={(e) => {
                                            this.setState({ editableProgramName: (e.target as HTMLInputElement).value }, () => {
                                                this.validateEditableProgramName();
                                            });
                                        }}
                                        style={{ height: '30px' }}
                                        disabled={!this.isProgramSelected()}
                                    />

                                </div>
                                {this.state.editableProgramNameError && (
                                    <small style={{ color: 'red', marginLeft: '38%' }}>{this.state.editableProgramNameError}</small>
                                )}
                            </div>
                        </div>

                    </div>
                </Dialog>
                {programDialog}
                <Toast ref={el => this.toast = el} />
            </div>
        );
    }



    // This will display list of students
    private studentActionRow(student) {
        // Impersonating URL using loginId
        return (
            <div className="student-row">
                <img title={SiteStore.translate("EDIT_STUDENT")} className="cursor-pointer" src="/res/icons/24/edit.png"
                    onClick={this.openEditDialogForStudent.bind(this, student)} />

                <img title={SiteStore.translate("RELEASE")} className="cursor-pointer" src="/res/icons/24/trash.png"
                    onClick={this.releaseStudent.bind(this, student)} />
            </div>
        );
    }

    // Open add student popup to fill the student information 
    private addStudentOpenModal(classInfo) {
        this.setState({ dialogOpen: true });
    }

    // Release student from class
    private releaseStudent(student) {
        const studentNameOrCode = student.name ? student.name : student.login_username;
        const text = `${SiteStore.translate("CONFIRM_REMOVE")} ${studentNameOrCode} ?`;
        SiteStore.swalInputPopup(
            SiteStore.translate("RELEASE_STUDENT"),
            '',
            "",
            text,
            true,
            SiteStore.translate("YES_REMOVE"),
            SiteStore.translate("CANCEL"),
            () => {
                // releasing a student from a class using loginId
                SiteStore.releaseUserFromClass(student.login_id, _res => {
                    window.location.reload();
                });
            },
            "");
    }

}

export default ClassManagement;
