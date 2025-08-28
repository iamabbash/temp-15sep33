import { Fragment, h } from "preact";
import { Accordion, AccordionTab } from 'primereact/accordion';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { MultiSelect } from 'primereact/multiselect';
import { ProgressSpinner } from 'primereact/progressspinner';
import { ScrollPanel } from 'primereact/scrollpanel';
import { Skeleton } from 'primereact/skeleton';
import { Toast } from 'primereact/toast';
import SiteConstants from '../../models/SiteConstants';
import SiteModel from "../../models/SiteModel";
import SiteStore from "../../models/SiteStore";
import TokenHelper from "../../TokenHelper";
import BaseComponent from "../BaseComponent";
import EditAccountInfo from "../EditAccountInfo";
import CommonOtpDialog from "../OtpDailogComponent";
import SideBar from "../SideBar";
import TopBar from "../TopBar";

export class SupportTicket extends BaseComponent {
    private toast: Toast | null = null;

    constructor() {
        super();
        this.state = {
            userData: SiteStore.getDataUser(),
            dialogVisible: false,
            ticketSubject: '',
            ticketDescription: '',
            tickets: [],
            selectedTicket: null,
            searchTerm: '',
            showEditDialog: false,
            showOtpDialog: false,
            countdown: null,
            otpSent: false,
            displayDescription: '',
            isLoadingTickets: true,
            ticketImages: [],
            attachments: [],
            isDescriptionLoading: true,
            isAttachmentsLoading: true,
            isCreatingTicket: false,
            comments: [],
            threads: [],
            isLoadingThreads: true,
            rentThreadContent: '',
            currentThreadAttachments: [],
            activeThreadIndex: null,
            isLoadingThreadDetails: true,
            isReplyMode: false,
            selectedClasses: [],
            classesOptions: [],
            selectedStudents: [],
            studentsOptions: []
        };
    }

    // Displays a toast message
    showToast = (summary: string, detail: string, severity: "success" | "info" | "warn" | "error" = "info") => {
        if (this.toast) {
            this.toast.show({ severity, summary, detail, life: 3000 });
        } else {
            console.error("Toast reference is null.");
        }
    };

    fetchTickets = () => {
        SiteStore.getAllTickets(this.showToast, (response) => {
            if (response && response.data) {
                this.setState({
                    tickets: response.data,
                    isLoadingTickets: false
                });
            } else {
                console.error("Failed to fetch updated tickets or no tickets found");
                this.setState({ isLoadingTickets: false });
            }
        });
    };

    handleClassSelectionChange = (e) => {
        const selectedClassValues = e.value;
        this.setState({ selectedClasses: selectedClassValues }, () => {
            if (selectedClassValues.length === 1) {
                const classID = selectedClassValues[0][0];
                SiteStore.fetchClassRoster(classID)
                    .then((roster) => {
                        const typedRoster = roster as any[];
                        if (typedRoster && typedRoster.length > 0) {
                            const studentsOptions = typedRoster.map(student => ({
                                label: student.login_username,
                                value: [student.login_username, student.project_code]
                            }));
                            this.setState({ studentsOptions });
                        } else {
                            this.setState({
                                studentsOptions: [{
                                    label: "No Students Available",
                                    value: "",
                                    disabled: true
                                }]
                            });
                        }
                    })
                    .catch(error => {
                        console.error("Failed to fetch class roster:", error);
                        this.setState({
                            studentsOptions: [{
                                label: "No Students Available",
                                value: "",
                                disabled: true
                            }]
                        });
                    });
            } else {
                this.setState({ studentsOptions: [], selectedStudents: [] });
            }
        });
    };


    showDialog = (isReplyMode = false) => {
        if (!isReplyMode) {
            SiteStore.fetchClassesAsync().then(classes => {
                if (classes && classes.length > 0) {
                    const classesOptions = classes.map(cls => ({
                        label: cls.name,
                        value: [cls.teacher_class_id, cls.class_code, cls.expired, cls.name, cls.project_name]
                    }));
                    this.setState({ classesOptions });
                } else {
                    this.setState({
                        classesOptions: [{
                            label: "No Class Available",
                            value: "",
                            disabled: true
                        }]
                    });
                }
            }).catch(error => {
                console.error("Failed to fetch classes:", error);
                this.setState({
                    classesOptions: [{
                        label: "No Class Available",
                        value: "",
                        disabled: true
                    }]
                });
            });

            SiteStore._pullUserInfo().then(() => {
                const userString = localStorage.getItem("user") || "";
                const jsonData = JSON.parse(userString);
                this.setState({ userdata: jsonData });
                const { isEmailVerified, userEmail, isCodeActive } = jsonData;

                if (!userEmail) {
                    SiteStore.openSwalOkPopup(
                        SiteStore.translate("UPDATE_EMAIL_MSG"),
                        "warning", true, "Update Email"
                    ).then((result) => {
                        if (result.isConfirmed) {
                            this.setState({ showEditDialog: true });
                        }
                    });
                } else if (isEmailVerified === 0) {
                    SiteStore.openSwalOkPopup(
                        SiteStore.translate("VERIFY_EMAIL"),
                        "warning", true, "Verify Email"
                    ).then((result) => {
                        if (result.isConfirmed) {
                            this.setState({ showOtpDialog: true });
                            if (isCodeActive == 0) {
                                this.sendOtp();
                            }
                        }
                    });
                } else {
                    this.setState({
                        dialogVisible: true,
                        isReplyMode: isReplyMode,
                        ticketDescription: '',
                        ticketImages: [],
                    });
                }
            });
        } else {
            this.setState({
                dialogVisible: true,
                isReplyMode: isReplyMode,
                ticketDescription: '',
                ticketImages: [],
                isCreatingTicket: false
            });
        }
    };

    sendOtp = () => {
        SiteStore.sendOtp((success, message) => {
            if (success) {
                this.startCountdown();
            } else {
                console.error("Failed to send OTP:", message);
            }
        });
    };

    startCountdown() {
        this.setState({ countdown: 60 });
        const countdownInterval = setInterval(() => {
            this.setState(prevState => {
                if (prevState.countdown <= 1) {
                    clearInterval(countdownInterval);
                    return { countdown: null };
                }
                return { countdown: prevState.countdown - 1 };
            });
        }, 1000);
    }

    handleOtpSubmit = (otp) => {
        SiteStore.verifyOtp(otp, (success, responseData) => {
            if (success) {
                this.setState({ showOtpDialog: false });
                SiteStore.openSwalOkPopup(SiteStore.translate("EMAIL_VERIFY_SUCCESS"), "success").then(() => {
                    this.fetchUpdatedUserInfo();
                });
            } else {
                console.error("Failed to verify OTP:", responseData);
            }
        });
    };

    handleFileUpload = (event) => {
        this.setState({ ticketImages: event.files });
    };

    handleFileInputChange = (event: Event) => {
        const target = event.target as HTMLInputElement;
        if (!target.files) {
            return;
        }

        const newFiles = Array.from(target.files);
        const { ticketImages } = this.state;

        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'text/xml',
            'application/xml',
            'text/plain',
            'application/x-python-code',
            'text/x-python'
        ];
        const maxFiles = 5;
        const maxTotalSize = 5 * 1024 * 1024; // 5 MB in bytes

        // Filter allowed file types
        const validNewFiles = newFiles.filter((file) => {
            return (
                allowedTypes.indexOf(file.type) !== -1 ||
                file.name.endsWith('.py') ||
                file.name.endsWith('.xml')
            );
        });

        if (validNewFiles.length !== newFiles.length) {
            this.showToast("Info", SiteStore.translate("ONLY_ALLOWED_FILES"), "info");
        }

        // Calculate total file size
        const totalSize = [...ticketImages, ...validNewFiles].reduce((sum, file) => sum + file.size, 0);

        if (totalSize > maxTotalSize) {
            this.showToast("Info", SiteStore.translate("UPLOAD_SIZE_LIMIT"), "info");
            target.value = "";
            return;
        }

        const combinedFiles = [...ticketImages, ...validNewFiles];

        // Limit to max 5 files
        if (combinedFiles.length > maxFiles) {
            this.showToast("Info", `You can only upload a maximum of ${maxFiles} files at a time.`, "info");
            this.setState({ ticketImages: combinedFiles.slice(0, maxFiles) });
        } else {
            this.setState({ ticketImages: combinedFiles });
        }

        target.value = "";
    };

    onSearchChange = (e) => {
        this.setState({ searchTerm: e.target.value });
    };

    getFilteredTickets() {
        const { searchTerm, tickets } = this.state;
        if (!searchTerm) return tickets;
        return tickets.filter(ticket => ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()));
    }

    componentDidMount() {
        if (!this.state.userData.userEmail) {
            this.showToast("Info", SiteStore.translate("EMAIL_MISSING"), 'info');
            this.setState({ isLoadingTickets: false });
        } else if (!this.state.userData.isEmailVerified) {
            this.showToast("Info", SiteStore.translate("EMAIL_UNVERIFIED"), 'info');
            this.setState({ isLoadingTickets: false });
        } else {
            this.fetchTickets();
        }
    }

    hideDialog = () => {
        this.setState({ dialogVisible: false });
    }

    onSubjectChange = (e: any) => {
        this.setState({ ticketSubject: e.target.value });
    }

    onDescriptionChange = (e: any) => {
        this.setState({ ticketDescription: e.target.value });
    }

    resetForm = () => {
        this.hideDialog();
        this.setState({
            ticketSubject: '',
            ticketDescription: '',
            ticketImages: [],
            selectedClasses: [],
            selectedStudents: []

        });
    }

    handleCreateTicket = (isReplyMode = false) => {
        if (this.state.isCreatingTicket) return;

        const { ticketSubject, ticketDescription, ticketImages, selectedTicket, selectedClasses, selectedStudents, threads } = this.state;

        if (!isReplyMode) {
            this.setState({ isCreatingTicket: true });
            const formData = new FormData();
            formData.append('subject', ticketSubject);
            formData.append('description', ticketDescription);

            const classesArray = selectedClasses.map(classItem => ({
                class_code: classItem[1],
                expired: classItem[2],
                name: classItem[3],
                project_name: classItem[4]
            }));
            formData.append('classes', JSON.stringify(classesArray));

            const studentsArray = selectedStudents.map(studentItem => ({
                login_username: studentItem[0],
                project_code: studentItem[1]
            }));
            formData.append('students', JSON.stringify(studentsArray));


            for (let i = 0; i < ticketImages.length; i++) {
                formData.append('files', ticketImages[i]);
            }

            SiteStore.createSupportTicket(formData, this.showToast)
                .then(responseData => {
                    this.setState({ isCreatingTicket: false });
                    if (responseData) {
                        this.fetchTickets();
                        this.resetForm();
                    }
                })
                .catch(error => {
                    this.setState({ isCreatingTicket: false });
                    console.error("Error in creating support ticket:", error);
                });
        } else {
            if (!selectedTicket || !selectedTicket.id) {
                console.error("No ticket selected");
                return;
            }

            let replyEmail = SiteConstants.zohoEnum.zohoEmail;
            let ticketCreatorEmail = "";

            for (let i = threads.length - 1; i >= 0; i--) {
                if (threads[i].author.type === SiteConstants.zohoEnum.endUser) {
                    ticketCreatorEmail = threads[i].author.email;
                    break;
                }
            }

            if (threads && threads.length > 1) {
                for (let i = threads.length - 1; i >= 0; i--) {
                    let threadEmail = threads[i].author.email;
                    if (threadEmail !== SiteConstants.zohoEnum.zohoEmail && threadEmail !== ticketCreatorEmail) {
                        replyEmail = threadEmail;
                        break;
                    }
                }
            }

            this.setState({ isCreatingTicket: true });
            let formData = new FormData();
            formData.append('description', ticketDescription);
            formData.append('ticketId', selectedTicket.id);
            formData.append('emailTo', replyEmail);
            ticketImages.forEach((file) => formData.append('files', file));

            SiteStore.createTicketReply(formData)
                .then(responseData => {
                    this.setState({ isCreatingTicket: false });
                    if (responseData) {
                        this.fetchTicketDetails(selectedTicket.id);
                        this.resetForm();
                    }
                })
                .catch(error => {
                    this.setState({ isCreatingTicket: false });
                    console.error("Error in reply ticket:", error);
                });
        }
    };

    fetchTicketDetails = (ticketId) => {
        this.setState({
            isDescriptionLoading: true,
            isAttachmentsLoading: true,
            isLoadingThreads: true,
        });

        SiteStore.getTicketById(ticketId, (success, responseData) => {
            if (success) {
                this.setState({
                    displayDescription: responseData.data.description,
                    threads: responseData.data.threads,
                    comments: responseData.data.comments,
                    isDescriptionLoading: false,
                    isLoadingThreads: false
                });

                const fetchAttachmentPromises = responseData.data.attachments.map(attachment =>
                    new Promise(resolve => {
                        SiteStore.getZohoFile(attachment.href, (success, blob) => {
                            if (success) {
                                const url = URL.createObjectURL(blob);
                                resolve({ ...attachment, url: url });
                            } else {
                                resolve({ ...attachment });
                            }
                        });
                    })
                );

                Promise.all(fetchAttachmentPromises).then(updatedAttachments => {
                    this.setState({
                        attachments: updatedAttachments,
                        isAttachmentsLoading: false,
                    });
                });
            } else {
                console.error("Failed to fetch ticket details");
                this.setState({
                    isDescriptionLoading: false,
                    isAttachmentsLoading: false,
                    isLoadingThreads: false
                });
            }
        });
    };

    selectTicket = (ticket) => {
        this.setState({
            selectedTicket: ticket,
        });

        this.fetchTicketDetails(ticket.id);
    };

    saveUserInfo(updatedUserData) {
        const { email, firstName, lastName, phoneNumber } = updatedUserData;
        const { isCodeActive } = this.state.userData;
        SiteStore.updateProfile(email, firstName, lastName, phoneNumber, (success, responseData) => {
            if (success) {
                this.setState({
                    showEditDialog: false,
                    showOtpDialog: true,
                    userData: { ...this.state.userData, email: email }
                });
                if (isCodeActive == 0) {
                    this.sendOtp();
                }
            } else {
                const errorMessage = SiteStore.translate(responseData.code);
                console.error("Error updating profile: ", errorMessage);
                this.showToast("Error", errorMessage, "error");
            }
        });
    }

    fetchUpdatedUserInfo() {
        SiteStore._pullUserInfo().then(() => {
            this.setState({
                userData: SiteStore.getDataUser()
            }, () => {
                window.location.reload();
            });
        }).catch(error => console.error("Failed to fetch updated user info:", error));
    }

    header = () => {
        const headerTitle = this.state.isReplyMode ? SiteStore.translate("REPLY_TO_TICKET") : SiteStore.translate("CREATE_TICKET_HEADING");
        return (
            <Fragment>
                <h5>{headerTitle}</h5>
                <hr className="separator-horizontal m-t-20p" />
            </Fragment>
        );
    };

    dialogFooter = () => {
        const buttonText = this.state.isReplyMode ? SiteStore.translate("SEND_REPLY") : SiteStore.translate("CREATE_TICKET_BTN");
        return (
            <Fragment>
                <hr className="separator-horizontal" />
                <div className="fields button-container">
                    <Button className="cancel-license-btn" onClick={this.resetForm}>
                        {SiteStore.translate("CANCEL")}
                    </Button>
                    {this.state.isReplyMode ? (
                        <Button className={`create-license-btn`} onClick={() => this.handleCreateTicket(true)}>
                            {this.state.isCreatingTicket ? <ProgressSpinner style={{ width: '20px', height: '20px' }} strokeWidth="8" /> : buttonText}
                        </Button>
                    ) : (
                        <Button className={`create-license-btn`} onClick={() => this.handleCreateTicket(false)}>
                            {this.state.isCreatingTicket ? <ProgressSpinner style={{ width: '20px', height: '20px' }} strokeWidth="8" /> : buttonText}
                        </Button>
                    )}
                </div>
            </Fragment>
        );
    };


    renderTicketListSkeleton = () => {
        return (
            <div>
                {[...Array(8)].map((_, index) => (
                    <div key={index} className="flex-center-mb10">
                        <Skeleton shape="circle" size="35px" className="mr-2" />
                        <div className="flex-1 ">
                            <Skeleton width="90%" height="35px" className="mb-2 m-l-10p" />
                        </div>
                    </div>
                ))}
            </div>
        );
    };

    renderSelectedTicketSkeleton = () => {
        return (
            <div>
                <Skeleton width="80%" height="4rem" className="mb-2" />
                <br />
                <hr className="separator-horizontal" />
                <br />
                <Skeleton width="100%" height="20rem" className="mb-2" />
            </div>
        );
    };

    renderNoTicketsAvailable = () => {
        return (
            <div className="center-top-20">
                <img src="res/icons/48/no-ticket.svg" className="no-tickets-image" alt="No tickets" />
                <p>{SiteStore.translate("NO_TICKET_AVAILABLE")}</p>
            </div>
        );
    };

    removeImage = (index) => {
        this.setState(prevState => ({
            ticketImages: prevState.ticketImages.filter((_, i) => i !== index)
        }));
    };

    renderAttachments = () => {
        const { attachments } = this.state;

        if (!attachments || attachments.length === 0) {
            return null;
        }

        return (
            <div>
                <h4 className="m-10p">Attachments:</h4>
                <hr className="separator-horizontal" />
                {attachments.map((attachment, index) => (
                    <div key={index} className="article-attachment-download">
                        <img src="/res/icons/24/download.svg" title="Download" alt="Download" className="pointer" onClick={() => this.downloadAttachment(attachment)} />
                        {attachment.name}
                    </div>
                ))}
            </div>
        );
    };


    handleAccordionChange = (e) => {
        const { threads, selectedTicket } = this.state;
        let newIndex = e.index;

        if (Array.isArray(newIndex)) {
            newIndex = newIndex[1];
        }

        this.setState({
            activeThreadIndex: newIndex,
            isLoadingThreadDetails: true,
        });

        if (newIndex !== null && threads[newIndex]) {
            const threadId = threads[newIndex].id;
            const ticketId = selectedTicket.id;
            this.fetchThreadDetails(ticketId, threadId);
        }
    };


    fetchThreadDetails = (ticketId, threadId) => {
        this.setState({ isLoadingThreadDetails: true });
        SiteStore.getThreadByThreadId(ticketId, threadId, (success, responseData) => {
            if (success) {
                this.setState({
                    currentThreadContent: responseData.data.content.replace(`src="/api`, `src="https://desk.zoho.com/api`),
                    currentThreadAttachments: responseData.data.attachments,
                    isLoadingThreadDetails: false,
                });
            } else {
                console.error('Failed to fetch thread details');
                this.setState({
                    isLoadingThreadDetails: false,
                });
            }
        });
    };

    downloadAttachment = async (attachment) => {
        try {
            SiteStore.getZohoFile(attachment.href, (success, blob) => {
                if (success) {
                    SiteStore.download(blob, attachment.name);
                } else {
                    console.error("Error downloading file");
                }
            });
        } catch (error) {
            console.error("Error downloading file:", error);
        }
    };

    renderThreadDetails = () => {
        const { currentThreadContent, currentThreadAttachments, isLoadingThreadDetails } = this.state;

        if (isLoadingThreadDetails) {
            return <ProgressSpinner style={{ width: '50px', height: '50px' }} strokeWidth="8" />;
        }

        return (
            <div>
                <div dangerouslySetInnerHTML={{ __html: currentThreadContent }} />
                {currentThreadAttachments.map((attachment) => (
                    <div key={attachment.id} className="article-attachment-download">
                        <img src="/res/icons/24/download.svg" title="Download" alt="Download" className="pointer" onClick={() => this.downloadAttachment(attachment)} />
                        {attachment.name}
                    </div>
                ))}
            </div>
        );
    };


    renderSelectedTicketDetails() {
        const { selectedTicket, isDescriptionLoading, isAttachmentsLoading, threads, isLoadingThreads } = this.state;

        if (!selectedTicket) {
            return <div className="support-tickets-not-selected">{SiteStore.translate("NO_TICKET_SELECTED")}</div>;
        }

        const ticketCreator = threads && threads.length > 0 ? threads[threads.length - 1].author : null;
        const ticketCreatorName = ticketCreator ? `${ticketCreator.firstName ?? ''} ${ticketCreator.lastName ?? ''}`.trim() : '';
        const ticketCreatorInitials = ticketCreator ? `${ticketCreator.firstName?.[0]?.toUpperCase() ?? ''}${ticketCreator.lastName?.[0]?.toUpperCase() ?? ''}` : '';

        const threadsForDisplay = threads && threads.length > 0 ? threads.slice(0, -1) : [];

        return (
            <div className="ticket-info">
                <div>
                    <div className="Ticket-header">
                        <h3 className="ticket-title">{selectedTicket ? selectedTicket.subject : <Skeleton width="100%" height="2rem" />}</h3>
                        <Button className="create-license-btn reply-button" onClick={() => this.showDialog(true)} iconPos="left">
                            <img src="res/icons/24/reply.svg" alt="Reply" className="m-r-10p" />
                            {SiteStore.translate("REPLY")}
                        </Button>
                    </div>
                    <hr className="separator-horizontal" />
                    <div className="ticket-threads">
                        {isLoadingThreads ? (
                            <Skeleton width="100%" height="4rem" className="m-t-10p" />
                        ) : (
                            threadsForDisplay.length > 0 ? (
                                <Accordion multiple activeIndex={[this.state.activeThreadIndex]} onTabChange={this.handleAccordionChange}>
                                    {threadsForDisplay.map((thread, index) => (
                                        <AccordionTab
                                            key={index}
                                            header={
                                                <div style={{ display: 'flex', alignItems: 'center' }}>
                                                    <div style={{
                                                        width: '50px',
                                                        minWidth: '50px',
                                                        height: '50px',
                                                        borderRadius: '50%',
                                                        backgroundColor: TokenHelper.getColorFromName(thread.author.firstName?.[0]?.toUpperCase() || thread.author.lastName?.[0]?.toUpperCase()),
                                                        color: 'black',
                                                        display: 'flex',
                                                        justifyContent: 'center',
                                                        alignItems: 'center',
                                                        marginRight: '10px'
                                                    }}>
                                                        {thread.author.email === SiteConstants.zohoEnum.zohoEmail ? ticketCreatorInitials : `${thread.author.firstName?.[0]?.toUpperCase() ?? ''}${thread.author.lastName?.[0]?.toUpperCase() ?? ''}`}
                                                    </div>
                                                    <div>
                                                        {thread.author.email === SiteConstants.zohoEnum.zohoEmail ? ticketCreatorName : `${thread.author.firstName ?? ''} ${thread.author.lastName ?? ''}`} - {new Date(thread.createdTime).toLocaleString()}
                                                        <br /> <br />
                                                        {this.state.activeThreadIndex !== index ? (
                                                            <div className="font-normal">
                                                                {thread.summary}
                                                            </div>
                                                        ) : null}
                                                    </div>
                                                </div>
                                            }
                                        >
                                            {this.state.activeThreadIndex === index ? this.renderThreadDetails() : null}
                                        </AccordionTab>
                                    ))}
                                </Accordion>
                            ) : null
                        )}
                    </div>
                    <div>
                        {isDescriptionLoading ? (
                            <Skeleton width="100%" height="8rem" className="mb-2 m-t-20p" />
                        ) : (
                            <p className="m-t-20p align-items-justify">{this.state.displayDescription}</p>
                        )}
                    </div>
                    <div className="attachment-display m-b-20p">
                        {isAttachmentsLoading ? (
                            <Skeleton width="50%" height="5rem" />
                        ) : (
                            this.renderAttachments()
                        )}
                    </div>
                </div>
            </div>
        );
    }


    render(props) {
        const { showEditDialog, isLoadingTickets, isReplyMode } = this.state;
        const filteredTickets = this.getFilteredTickets();
        return (
            <div className="flex-column-vh">
                <TopBar selectedMenuItem={SiteModel.pageNames.supportTicket} />
                <SideBar selectedMenuItem={SiteModel.pageNames.supportTicket} />
                <div className="main-area main-area-padding">
                    <div className="full-height container-flex">
                        <div className="zoho-left-scroll">
                            <div className="m-b-20p">
                                <InputText placeholder={SiteStore.translate("SEARCH")} type="text" value={this.state.searchTerm} onInput={this.onSearchChange} className="full-width" />
                            </div>

                            <ScrollPanel className="scroll-panel-custom">
                                <ul class="support-tickets-ul">
                                    {isLoadingTickets ? (
                                        this.renderTicketListSkeleton()
                                    ) : filteredTickets.length > 0 ? (
                                        filteredTickets.map((ticket, index) => (
                                            <div className="ticket-list-item "
                                                style={{ backgroundColor: this.state.selectedTicket && this.state.selectedTicket.id === ticket.id ? '#D6E4FF' : 'transparent' }}
                                                onClick={() => this.selectTicket(ticket)} key={index}>
                                                <div className="support-ticket-profile-circle"
                                                    style={{ backgroundColor: TokenHelper.getColorFromName(ticket.contact.firstName?.toUpperCase() || ticket.contact.lastName?.toUpperCase()) }}>
                                                    <span>{ticket.contact.firstName?.charAt(0)}</span><span>{ticket.contact.lastName?.charAt(0)}</span>
                                                </div>
                                                <li className="p-l-10p">
                                                    {ticket.subject}
                                                    <br />
                                                    <span className="timestamp-span">{TokenHelper.formatDate(ticket.createdTime)}</span>
                                                </li>
                                            </div>
                                        ))
                                    ) : (
                                        this.renderNoTicketsAvailable()
                                    )}
                                </ul>
                            </ScrollPanel>

                            <div className="create-ticket-btn">
                                <button className="createBtn" onClick={() => this.showDialog(false)}>
                                    {SiteStore.translate("NEW_TICKET")}
                                    <img src="/res/icons/32/uiplus-white.png" />
                                </button>
                            </div>
                        </div>

                        <div className="flex-70-padding-left-20">
                            {this.renderSelectedTicketDetails()}
                        </div>
                    </div>
                </div>
                <Toast ref={el => this.toast = el} />
                <Dialog
                    header={this.header}
                    visible={this.state.dialogVisible}
                    onHide={this.hideDialog}
                    modal
                    draggable={false}
                    closable={false}
                    style={{ width: '60vw', minWidth: '550px' }}
                    contentClassName="dialog-content-custom"
                    footer={this.dialogFooter}
                >
                    {!isReplyMode && (
                        <div className="create-ticket-container">
                            <label className="create-ticket-label">{SiteStore.translate("SUBJECT")}:<span className="required-star">*</span></label>
                            <InputText
                                id="subject"
                                value={this.state.ticketSubject}
                                onChange={(e) => this.onSubjectChange(e)}
                                className="input-field-license create-ticket-input"
                                placeholder="Subject"
                            />
                        </div>)}

                    <div className="create-ticket-container">
                        <label className="create-ticket-label">{isReplyMode ? "Reply" : SiteStore.translate("DESCRIPTION")}:<span className="required-star">*</span></label>
                        <InputTextarea
                            id="description"
                            value={this.state.ticketDescription}
                            onChange={(e) => this.onDescriptionChange(e)}
                            rows={5}
                            className="input-field-license create-ticket-input"
                            placeholder="Description"
                        />
                    </div>

                    {!isReplyMode && (
                        <div className="create-ticket-container">
                            <label className="create-ticket-label">Select Class:</label>
                            <MultiSelect
                                value={this.state.selectedClasses}
                                options={this.state.classesOptions}
                                onChange={this.handleClassSelectionChange}
                                optionLabel="label"
                                placeholder="Select Classes"
                                display="chip"
                                maxSelectedLabels={5}
                                className="input-field-license create-ticket-input"
                            />
                        </div>)}

                    {this.state.selectedClasses.length === 1 && (
                        <div className="create-ticket-container">
                            <label className="create-ticket-label">Select Students:</label>
                            <MultiSelect
                                value={this.state.selectedStudents}
                                options={this.state.studentsOptions}
                                onChange={(e) => this.setState({ selectedStudents: e.value })}
                                optionLabel="label"
                                placeholder="Select Students"
                                display="chip"
                                className="input-field-license create-ticket-input"
                            />
                        </div>)}

                    <div className="create-ticket-container full-width ">
                        <span className="create-ticket-label">{SiteStore.translate("ATTACHMENTS")}:</span>
                        <div className="attachment-input-container">
                            <input
                                type="file"
                                id="imageUpload"
                                name="imageUpload"
                                accept=".jpg, .jpeg, .png, .xml, .py"
                                multiple
                                onChange={this.handleFileInputChange}
                                className="incorrect-register-hidden"
                            />
                            <label htmlFor="imageUpload" className="image-upload-label">
                                <img src="/res/icons/32/attachments.svg" title="Attachments" alt="Attach" className="m-r-10p" style={{ verticalAlign: 'middle' }} />
                                <span>Upload attachments (JPG, JPEG, PNG, XML & PY only, max 5 files)</span>
                            </label>
                            {this.state.ticketImages.length > 0 && (
                                <div className="image-preview-container image-preview-style">
                                    {this.state.ticketImages.map((image, index) => {
                                        const isImage = image.type.startsWith('image/');
                                        const isPyOrXml = image.name.endsWith('.py') || image.name.endsWith('.xml');
                                        const trimmedImageName = image.name.length > 5 ? `${image.name.slice(0, 10)}...` : image.name;
                                        return (
                                            <div key={index} className="image-preview-container">
                                                {isImage ? (
                                                    <Fragment>
                                                        <img src={URL.createObjectURL(image)} alt={`preview ${index}`} className="image-preview-full" />
                                                        <div className="text-center">{trimmedImageName}</div>
                                                    </Fragment>
                                                ) : isPyOrXml ? (
                                                    <Fragment>
                                                        <img src="/res/icons/48/file-text.svg" alt="File" className="image-preview-full" />
                                                        <div className="text-center">{trimmedImageName}</div>
                                                    </Fragment>
                                                ) : null}
                                                <button onClick={() => this.removeImage(index)} className="image-preview-close-btn">X</button>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>

                </Dialog>

                <EditAccountInfo
                    visible={showEditDialog}
                    onHide={() => this.setState({ showEditDialog: false })}
                    onSave={(updatedUserData: any) => {
                        this.saveUserInfo(updatedUserData);
                    }}
                    initialData={{
                        email: this.state.userData.email || '',
                        firstName: this.state.userData.firstName || '',
                        lastName: this.state.userData.lastName || '',
                        phoneNumber: this.state.userData.phoneNumber || '',
                    }}
                />
                <CommonOtpDialog
                    visible={this.state.showOtpDialog}
                    onHide={() => this.setState({ showOtpDialog: false })}
                    onSubmitOtp={this.handleOtpSubmit}
                    userEmail={this.state.userData.email ? this.state.userData.email : this.state.userData.userEmail}
                    resendOtp={this.sendOtp}
                    isResendEnabled={this.state.countdown === null}
                    countdown={this.state.countdown}
                />
            </div>
        );
    }
}

export default SupportTicket;
