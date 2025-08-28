import { useState } from 'preact/hooks';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Fragment, h } from 'preact';

const CommonOtpDialog = ({ visible, onHide, onSubmitOtp, userEmail, resendOtp, isResendEnabled, countdown }) => {
    const [otp, setOtp] = useState(['', '', '', '', '', '']);

    const resetOtpFields = () => {
        setOtp(['', '', '', '', '', '']);
    };

    const handleChange = (e, index) => {
        const newOtp = [...otp];
        newOtp[index] = e.target.value.slice(0, 1);
        setOtp(newOtp);
    
        if (e.target.value && index < otp.length - 1) {
            const nextInput = document.getElementById(`otp-input-${index + 1}`);
            if (nextInput) {
                nextInput.focus();
            }
        }
    };

    const handleKeyUp = (e, index) => {
        if (e.key === "Backspace" && index > 0) {
            const prevInput = document.getElementById(`otp-input-${index - 1}`);
            if (prevInput) {
                prevInput.focus();
            }
        }
    };

    const handleSubmit = () => {
        onSubmitOtp(otp.join(''));
    };

    const handleClose = () => {
        resetOtpFields();
        onHide();
    };

    const otpInputs = otp.map((value, index) => (
        <InputText key={index}
            id={`otp-input-${index}`}
            value={value}
            onChange={(e) => handleChange(e, index)}
            onKeyUp={(e) => handleKeyUp(e, index)}
            className="otp-input-box"
            maxLength={1}
            autoFocus={index === 0} />
    ));

    const isOtpComplete = otp.every(value => value.trim().length === 1);

    return (
        <Fragment>
            <Dialog header="Email verification" visible={visible} style={{ width: '50vw' }} onHide={handleClose} modal draggable={false} closable={false}>
                <div className="otp-dialog-description">
                    Verify Your Email Credential
                    <br />
                    We have sent a 6-digit passcode to your email - {userEmail}
                </div>
                <div className="otp-input-container">
                    {otpInputs}
                </div>
                <div className="otp-resend-link m-r-10p">
                    {countdown !== null ? (
                        `Resend OTP in ${countdown} seconds`
                    ) : (
                        isResendEnabled && <a onClick={resendOtp}>Resend OTP</a>
                    )}
                </div>
                <div className="otp-actions-container">
                    <div className="otp-skip-link" onClick={handleClose}>
                        Skip
                    </div>
                    <Button label="Continue"
                        className="create-license-btn"
                        onClick={handleSubmit}
                        disabled={!isOtpComplete} />
                </div>
            </Dialog>
        </Fragment>
    );
};

export default CommonOtpDialog;
