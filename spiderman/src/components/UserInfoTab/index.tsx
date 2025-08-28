import BaseComponent from "../BaseComponent";
import SiteModel from "../../models/SiteModel";
import CommonOtpDialog from "../OtpDailogComponent";
import EditAccountInfo from "../EditAccountInfo"
import SiteStore from "../../models/SiteStore";
import ControlButton from "../ControlButton";
import FillerSection from "../FillerSection";
import SiteConstants from "../../models/SiteConstants";
import { h, Fragment } from "preact";
import { Toast } from 'primereact/toast';

export class UserInfoTab extends BaseComponent {
    private toast: Toast | null = null;

    constructor() {
        super();

        function pullState() {
            return {
                tab: SiteModel.state.tab,
                userdata: SiteStore.getDataUser(),
                showCommonOtpDialog: false,
                showOtpDialog: false,
                otp: ['', '', '', '', '', ''],
                showEditDialog: false,
                countdown: null,
                editableUser: {
                    email: '',
                    firstName: '',
                    lastName: '',
                    phoneNumber: ''
                }
            };
        }

        this.state = pullState();
        SiteModel.listen(this, SiteModel.EvtTabNavigation, () => this.setState(pullState));
        SiteModel.listen(this, SiteConstants.SiteEvents.updatedUserInfo, () => this.setState(pullState));
        this.showDialog = this.showDialog.bind(this);
        this.hideDialog = this.hideDialog.bind(this);
        this.onInputChange = this.onInputChange.bind(this);
        this.saveChanges = this.saveChanges.bind(this);
        this.toggleOtpDialog = this.toggleOtpDialog.bind(this);
        this.hideOtpDialog = this.hideOtpDialog.bind(this);
        this.onOtpChange = this.onOtpChange.bind(this);
        this.startCountdown = this.startCountdown.bind(this);
    }

    // Displays a toast message
    showToast = (summary: string, detail: string, severity: "success" | "info" | "warn" | "error" = "info") => {
        if (this.toast) {
            this.toast.show({ severity, summary, detail, life: 3000 });
        } else {
            console.error("Toast reference is null.");
        }
    };

    public signOut() {
        SiteStore.doSignOut();
    }

    public returnToDashboard() {
        if (window.location.pathname.split('#')[0].endsWith('/dashboard')) {
            SiteModel.doChangePage(SiteConstants.SitePages.dashboard);
        } else {
            let path = window.location.href.split('/');
            path.pop()
            window.location.href = path.join('/') + '/dashboard';
        }
    }

    toggleCommonOtpDialog = () => {
        this.setState({ showCommonOtpDialog: !this.state.showCommonOtpDialog });
    };

    sendOtp = () => {
        if (this.state.userdata.isCodeActive === 0) {
            SiteStore.sendOtp((success, message) => {
                if (!success) {
                    console.error("Failed to send OTP:", message);
                }
            });
        }
        this.toggleCommonOtpDialog();
        this.startCountdown();
    };



    toggleOtpDialog = (isVisible) => {
        this.setState({
            showOtpDialog: isVisible,
            otp: ['', '', '', '', '', '']
        });
    };

    hideOtpDialog() {
        this.setState({
            showOtpDialog: false,
            otp: ['', '', '', '', '', ''],
        });
    }

    onOtpChange = (value, index) => {
        const newOtp = [...this.state.otp];
        newOtp[index] = value.slice(0, 1);
        this.setState({ otp: newOtp });

        if (value && index < this.state.otp.length - 1) {
            const nextInput = document.getElementById(`otp-input-${index + 1}`);
            if (nextInput) {
                nextInput.focus();
            }
        }
    };

    handleOtpSubmit = (otp) => {
        SiteStore.verifyOtp(otp, (success, responseData) => {
            if (success) {
                SiteStore.openSwalOkPopup("Email Verified Successfully", "success").then(() => {
                    this.fetchUpdatedUserInfo();
                });
                this.toggleCommonOtpDialog();
            } else {
                console.error("Failed to verify OTP:", responseData);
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


    resendOtp = () => {
        this.sendOtp();
    };


    showDialog() {
        this.setState({
            showEditDialog: true,
            editableUser: {
                email: this.state.userdata.userEmail || '',
                firstName: this.state.userdata.firstName || '',
                lastName: this.state.userdata.lastName || '',
                phoneNumber: this.state.userdata.phoneNumber || ''
            }
        });
    }

    hideDialog() {
        this.setState({ showEditDialog: false });
    }

    onInputChange(e, name) {
        this.setState({
            editableUser: {
                ...this.state.editableUser,
                [name]: e.target.value
            }
        });
    }

    saveChanges(updatedUserData) {
        const { email, firstName, lastName, phoneNumber } = updatedUserData;
        SiteStore.updateProfile(email, firstName, lastName, phoneNumber, (success, responseData) => {
            if (success) {
                const successMessage = SiteStore.translate(responseData.code);
                SiteStore.openSwalOkPopup(successMessage, "success")
                    .then(() => this.fetchUpdatedUserInfo())
                    .catch(error => console.error("Error during post-update fetch:", error));
                this.setState({ showEditDialog: false });
            } else {
                const errorMessage = SiteStore.translate(responseData.code);
                console.error("Failed to update profile:", responseData);
                this.showToast("Error", errorMessage, "error");
            }
        });
    }


    fetchUpdatedUserInfo() {
        SiteStore._pullUserInfo().then(() => {
            this.setState({
                userdata: SiteStore.getDataUser()
            }, () => {
                window.location.reload();
            });
        }).catch(error => console.error("Failed to fetch updated user info:", error));
    }

    public render(props: any) {
        const { fullName, userEmail, organization, org_name, name, user_name, phoneNumber, isEmailVerified, isCodeActive } = this.state.userdata;
        const hasValidFullName = fullName && fullName.trim() !== "";
        return (<div class="main-area">
            <div class="section-container">
                <div class="section">
                    <h2>
                        {SiteStore.translate("ACCOUNT_INFO")}
                        {!SiteStore.checkFunction(SiteConstants.functions.student_class_info) && <img src="/res/icons/24/edit.png" alt="Edit" class="m-l-10p cursor-pointer" onClick={this.showDialog} />}
                    </h2>
                </div>
                <div class="section info-form">
                    <p class="info-field info-label">{SiteStore.translate("ORGANIZATION")}</p>
                    <p class="info-field">{organization ? organization : org_name}</p>
                    <p class="info-field info-label">{SiteStore.translate("ACCOUNT")}</p>
                    <p class="info-field">{name ? name : user_name}</p>
                    {userEmail && (
                        <Fragment>
                            <p class="info-field info-label">Email</p>
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                <p class="info-field" style={{ marginRight: '10px' }}>
                                    {userEmail}
                                </p>
                                {isEmailVerified === 1 ? (
                                    <span style={{ color: '#33578B', display: 'flex', alignItems: 'center' }}>
                                        (Verified
                                        <img src="/res/icons/24/verified-badge.svg" alt="Verified" style={{ marginLeft: '5px' }} />)
                                    </span>
                                ) : (
                                    <a onClick={isEmailVerified === 0 ? this.sendOtp : undefined}
                                        style={{
                                            cursor: isEmailVerified === 0 ? 'pointer' : 'default',
                                            color: isEmailVerified === 0 ? '#33578B' : '#ccc'
                                        }}>
                                        (Verify)
                                    </a>
                                )}
                            </div>
                        </Fragment>
                    )}

                    {hasValidFullName && (
                        <Fragment>
                            <p class="info-field info-label">Full Name</p>
                            <p class="info-field">{fullName.trim()}</p>
                        </Fragment>
                    )}

                    {phoneNumber && (
                        <Fragment>
                            <p class="info-field info-label">Phone Number</p>
                            <p class="info-field">{phoneNumber}</p>
                        </Fragment>
                    )}
                    <br />
                </div>
                <div class="section">
                    <div class="control-binder">
                        <ControlButton text={SiteStore.translate("SIGN_OUT")} action={this.signOut} img="/res/icons/32/uisignout.png" />
                    </div>
                </div>
                <FillerSection />
                <div class="section" style="text-align: center;">
                    <div class="text-link" onClick={this.returnToDashboard}>{SiteStore.translate("RETURN_TO_DASHBOARD")}</div>
                </div>
                <Toast ref={el => this.toast = el} />
                <EditAccountInfo
                    visible={this.state.showEditDialog}
                    onHide={() => this.setState({ showEditDialog: false })}
                    onSave={(updatedUserData) => {
                        this.saveChanges(updatedUserData);
                    }}
                    initialData={{
                        email: this.state.editableUser.email,
                        firstName: this.state.editableUser.firstName,
                        lastName: this.state.editableUser.lastName,
                        phoneNumber: this.state.editableUser.phoneNumber,
                    }}
                />
                <CommonOtpDialog
                    visible={this.state.showCommonOtpDialog}
                    onHide={this.toggleCommonOtpDialog}
                    onSubmitOtp={this.handleOtpSubmit}
                    userEmail={userEmail}
                    resendOtp={this.resendOtp}
                    isResendEnabled={this.state.countdown === null}
                    countdown={this.state.countdown}
                />
            </div>
        </div>);
    }
}

export default UserInfoTab;