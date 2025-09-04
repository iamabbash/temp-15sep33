import { Fragment, h } from "preact";
import { Dialog } from 'primereact/dialog';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Skeleton } from 'primereact/skeleton';
import SiteConstants from "../../../models/SiteConstants";
import SiteStore from "../../../models/SiteStore";
import BaseComponent from "../../BaseComponent";

// Get the icon for a given file type
const getFileIcon = (fileName, itemType) =>
{
    if (itemType === 'folder') {
        return "/res/icons/24/file.png"; // or whatever the folder icon path is
    }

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

    return "/res/icons/48/file-text.svg";
};

// check if print option need to be displayed
const isPrintableFile = (fileName) =>
{
    return fileName.endsWith('.pdf') || fileName.endsWith('.doc') || fileName.endsWith('.docx');
};

// Handling click events to toggle folder state
const FileItem = ({ item, setEmbededUrl, isOpen, toggleFolderOpen, openFolders, level = 0, downloadingFiles, handleDownloadFileClick, handleDownloadFolderClick, isLastItem }) =>
{
    const handleItemClick = (e) =>
    {
        e.stopPropagation();
        if (item.type === 'folder') {
            toggleFolderOpen(item.id);
            if (!isOpen) {
                setEmbededUrl(item.id, item.type);
            }
        } else {
            setEmbededUrl(item.id, item.type, item.name);
        }
    };

    const iconPath = getFileIcon(item.name, item.type);

    const rowStyle = {
        display: 'flex',
        alignItems: 'center',
        paddingLeft: `${10 + 30 * level}px`,
        borderBottom: "none",
        paddingTop: '10px',
        backgroundColor: item.type === 'file' ? 'var(--bg-color)' : ""
    };

    if ((level === 0 && !isOpen) || (isLastItem && !isOpen)) {
        rowStyle.borderBottom = "1px solid #ccc";
    }

    const itemNameStyle = {
        paddingTop: '5px'
    };

    const actionColumnStyle = {
        cursor: item.type === 'file' ? 'pointer' : 'default',
    };

    const renderActionColumn = () =>
    {
        if (item.type === 'file') {
            return downloadingFiles[item.id] ?
                <ProgressSpinner style={{ width: '24px', height: '24px' }} /> :
                <button onClick={(e) => { e.stopPropagation(); handleDownloadFileClick(item, e, SiteConstants.curriculumActions.downloadFile); }} className="curriculum-download-button">
                    <img src="/res/icons/24/download.svg" title="Download File" alt="Download" />
                </button>
        } else {
            return (
                <div>
                    {downloadingFiles[item.id] ?
                        <ProgressSpinner style={{ width: '24px', height: '24px' }} /> :
                        <button onClick={(e) => { e.stopPropagation(); handleDownloadFolderClick(e, item, SiteConstants.curriculumActions.downloadFolder); }} className="curriculum-download-button">
                            <img src="/res/icons/24/folder-download.png" width={24} title="Download Folder as Zip" alt="Download Folder" />
                        </button>}
                    {isOpen ?
                        <img src="/res/icons/24/circle-chevron-up.svg" className="pointer m-l-10p" onClick={handleItemClick} title="Close" alt="Close" />
                        : <img src="/res/icons/24/circle-chevron-down.svg" className="pointer m-l-10p" onClick={handleItemClick} title="Open" alt="Open" />}
                </div>
            )
        }
    };

    return (
        <Fragment>
            <div style={rowStyle}>
                <div className="file-name" style={itemNameStyle}>
                    <div className="file-thumb">
                        <img src={iconPath} alt="icon" style={{ width: '24px' }} />
                    </div>
                    <span onClick={handleItemClick}>{item.name}</span>
                </div>
                <div className="file-action" style={actionColumnStyle}>
                    {renderActionColumn()}
                </div>
            </div>
            {isOpen && item.type === 'folder' && item.entries?.map((subItem, index, array) => (
                <FileItem
                    key={subItem.id}
                    item={subItem}
                    setEmbededUrl={setEmbededUrl}
                    isOpen={openFolders.includes(subItem.id)}
                    toggleFolderOpen={toggleFolderOpen}
                    openFolders={openFolders}
                    level={level + 1}
                    downloadingFiles={downloadingFiles}
                    handleDownloadFileClick={handleDownloadFileClick}
                    handleDownloadFolderClick={handleDownloadFolderClick}
                    isLastItem={index === array.length - 1}
                />
            ))}
        </Fragment>
    );
};


export class CurriculumFolders extends BaseComponent
{
    constructor()
    {
        super();
        this.state = {
            fileList: null,
            openFolders: [],
            selectedFileUrl: '',
            selectedFileName: '',
            isDialogVisible: false,
            downloadingFiles: {}
        };

        this.toggleFolderOpen = this.toggleFolderOpen.bind(this);
        this.setEmbededUrl = this.setEmbededUrl.bind(this);
        this.fetchFileList = this.fetchFileList.bind(this);
    }

    componentDidMount()
    {
        this.fetchFileList();
    }

    // download folder zip handle
    // download folder zip handle
    handleDownloadFolderClick = (e, item, action) =>
    {
        e.stopPropagation();
        const classId = this.props.classInfo.teacher_class_id;

        this.setState(prevState => ({
            downloadingFiles: { ...prevState.downloadingFiles, [item.id]: true }
        }));

        // Pass both action and name dynamically
        SiteStore.getDownloadFolderUrl(item.id, item.name, classId, action, (downloadLink) =>
        {
            SiteStore.downloadFile(downloadLink, item.name);
            this.setState(prevState => ({
                downloadingFiles: { ...prevState.downloadingFiles, [item.id]: false }
            }));
        });
    };

    // download file handle
    handleDownloadFileClick = (item, e, action) =>
    {
        e.stopPropagation();
        const classId = this.props.classInfo.teacher_class_id; // Ensure class_id is defined here
        const fileName = item.name; // Capture file name here

        this.setState(prevState => ({
            downloadingFiles: { ...prevState.downloadingFiles, [item.id]: true }
        }));

        // Pass classId, action, and name
        SiteStore.getDownloadFileUrl(item.id, classId, action, fileName, (downloadLink) =>
        {
            SiteStore.downloadFile(downloadLink, item.name);
            this.setState(prevState => ({
                downloadingFiles: { ...prevState.downloadingFiles, [item.id]: false }
            }));
        });
    };

    // fetch curriculum of class
    fetchFileList()
    {
        const classId = this.props.classInfo.teacher_class_id;
        SiteStore.getAllCurriculum(classId, (curriculumList) =>
        {
            if (curriculumList && curriculumList.entries && curriculumList.entries.length > 0) {
                this.setState({ fileList: curriculumList.entries });
            } else {
                this.setState({ fileList: [] });
            }
        });
    }

    // open folder
    toggleFolderOpen(folderId)
    {
        this.setState(prevState =>
        {
            let newOpenFolders = [...prevState.openFolders];
            if (newOpenFolders.indexOf(folderId) !== -1) {
                newOpenFolders = newOpenFolders.filter(id => id !== folderId); // Close the folder
            } else {
                newOpenFolders.push(folderId); // Open the folder
            }

            // Update the 'isOpen' property of the folder
            const updatedFileList = prevState.fileList.map(item =>
            {
                if (item.id === folderId) {
                    return { ...item, isOpen: !item.isOpen };
                } else if (item.entries) {
                    // Update isOpen for nested folders
                    const updatedEntries = item.entries.map(entry =>
                    {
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


    // when a row is selected
    handleItemSelect = (item) =>
    {
        if (item.type === 'folder') {
            // If the folder is not already open, fetch its contents
            if (!this.state.openFolders.includes(item.id)) {
                this.setEmbededUrl(item.id, item.type);
            }
            // Toggle folder open or closed
            this.toggleFolderOpen(item.id);
        } else {
            // If it's a file, just set the embedded URL
            this.setEmbededUrl(item.id, item.type);
        }
    };

    // Function to set the URL of an embedded file or folder
    setEmbededUrl = (id, type, fileName = '') =>
    {
        const classId = this.props.classInfo.teacher_class_id; // Ensure class_id is available here
        if (type === 'file') {
            // Pass action as "preview file", include classId, and pass the fileName
            SiteStore.getEmbededList(id, classId, SiteConstants.curriculumActions.preview, fileName, (resp) =>
            {
                this.setState({
                    selectedFileUrl: resp,
                    selectedFileName: fileName,
                    selectedFileId: id, // Track the selected file's ID
                    isDialogVisible: true
                });
            });
        } else {
            SiteStore.getFolderList(id, (resp) =>
            {
                if (resp && resp.data && resp.data.entries) {
                    this.setState(prevState =>
                    {
                        const updatedFileList = this.updateFileListWithEntries(prevState.fileList, id, resp.data.entries);
                        return { fileList: updatedFileList };
                    });
                }
            });
        }
    };

    // Update the fileList with new entries for a specific folder
    updateFileListWithEntries(fileList, folderId, newEntries)
    {
        return fileList.map(item =>
        {
            if (item.id === folderId) {
                return { ...item, entries: newEntries };
            } else if (item.entries) {
                const updatedEntries = this.updateFileListWithEntries(item.entries, folderId, newEntries);
                return { ...item, entries: updatedEntries };
            }
            return item;
        });
    }

    // display skeleton before loading
    renderSkeleton()
    {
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

    // display curriculum data
    renderFileFolderList()
    {
        const isLoading = this.state.fileList === null;
        const hasContent = this.state.fileList && this.state.fileList.length > 0;

        if (isLoading) {
            return (
                <div className="skeleton-loading">{this.renderSkeleton()}</div>
            );
        }

        if (!hasContent) {
            return (
                <div className="curriculum-list">
                    <div className="no-content-message">
                        No curriculum available for this project type!
                    </div>
                </div>
            );
        }

        return (
            <div className="curriculum-list">
                <div className="file-list-header">
                    <div className="file-name">Name</div>
                    <div className="file-action">Action</div>
                </div>
                {this.state.fileList.map((item, index, array) => (
                    <FileItem
                        key={item.id}
                        item={item}
                        setEmbededUrl={this.setEmbededUrl}
                        isOpen={this.state.openFolders.includes(item.id)}
                        toggleFolderOpen={this.toggleFolderOpen}
                        openFolders={this.state.openFolders}
                        downloadingFiles={this.state.downloadingFiles}
                        handleDownloadFileClick={this.handleDownloadFileClick}
                        handleDownloadFolderClick={this.handleDownloadFolderClick}
                        isLastItem={index === array.length - 1}
                    />
                ))}
            </div>
        );
    }

    // display file in iframe
    handlePrintIframeContent = (action) =>
    {
        const { selectedFileId, selectedFileName } = this.state;
        const classId = this.props.classInfo.teacher_class_id; // Ensure class_id is defined here

        if (!selectedFileId) {
            console.warn("No file ID available.");
            return;
        }

        // Pass action, name, and classId
        SiteStore.getDownloadFileUrl(selectedFileId, classId, action, selectedFileName, (downloadLink) =>
        {
            fetch(downloadLink)
                .then(response => response.blob())
                .then(blob =>
                {
                    const blobURL = URL.createObjectURL(blob);
                    const printWindow = window.open(blobURL);

                    if (!printWindow) {
                        console.error("Failed to open print window.");
                        return;
                    }

                    printWindow.onload = () =>
                    {
                        printWindow.print();
                        printWindow.onafterprint = () =>
                        {
                            printWindow.close();
                            URL.revokeObjectURL(blobURL);
                        };
                    };
                })
                .catch(error =>
                {
                    console.error("Error fetching file:", error);
                    SiteStore.openSwalOkPopup(SiteStore.translate("Failed to retrieve file"), "error");
                });
        });
    };


    render(props)
    {
        return (
            <div>
                <div class="section-container">
                    <div class="full-width">
                        {
                            this.renderFileFolderList()
                        }
                    </div>
                </div>

                <Dialog
                    header={() => (
                        <div className="print-dialog-header">
                            <span>{this.state.selectedFileName || "File Viewer"}</span>
                            {isPrintableFile(this.state.selectedFileName) && (
                                <button className="print-button" onClick={() => this.handlePrintIframeContent(SiteConstants.curriculumActions.printFile)}>
                                    <img
                                        src="/res/icons/24/printer.svg"
                                        className="print-icon"
                                        title="click here to print"
                                        alt="Print"
                                    />
                                    {SiteStore.translate("PRINT")}
                                </button>
                            )}
                        </div>
                    )}
                    visible={this.state.isDialogVisible}
                    style={{ width: '80vw', height: '90vh' }}
                    onHide={() => this.setState({ isDialogVisible: false })}
                    draggable={false}
                >
                    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                        <iframe
                            className="curriculum-iframe"
                            src={this.state.selectedFileUrl}
                            style={{ width: '100%', height: '100%' }}
                            frameBorder="0"
                            allowFullScreen
                        ></iframe>
                    </div>
                </Dialog>
            </div>
        );
    }
}

export default CurriculumFolders;
