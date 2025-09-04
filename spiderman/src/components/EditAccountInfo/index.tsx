import { h, Fragment } from 'preact';
import SiteStore from "../../models/SiteStore";
import { useEffect, useState } from 'preact/hooks';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';

const EditAccountInfo = ({ visible, onHide, onSave, initialData }) => {
    const [editableUser, setEditableUser] = useState(initialData);

    useEffect(() => {
        setEditableUser({ ...initialData });
    }, [initialData]);

    const onInputChange = (e, name) => {
        setEditableUser(prevState => ({ ...prevState, [name]: e.target.value }));
    };

    const saveChanges = () => {
        onSave(editableUser);
    };

    const header = (
        <Fragment>
            <h5>{SiteStore.translate("Edit Acount")}</h5>
            <hr className="separator-horizontal m-t-20p" />
        </Fragment>
    );

    const dialogFooter = (
        <Fragment>
            <hr className="separator-horizontal" />
            <div className="fields button-container">
                <Button label={SiteStore.translate("CANCEL")} className="cancel-license-btn"
                    onClick={onHide} />
                <Button label={SiteStore.translate("Save")} className="create-license-btn" onClick={saveChanges} />
            </div>
        </Fragment>
    );

    return (
        <Dialog
            header={header}
            footer={dialogFooter}
            visible={visible}
            style={{ width: "25vw", minWidth: "550px" }}
            onHide={onHide}
            draggable={false}
            resizable={false}
            closable={false}
            contentClassName="dialog-content dialog-content-custom">
            <div className="fields">
                <label>Email:<span className="required-star">*</span></label>
                <InputText id="email" value={editableUser.email} onChange={(e) => onInputChange(e, 'email')} className="input-field-license" placeholder="Email" />
            </div>

            <div className="fields">
                <label>First Name:<span className="required-star">*</span></label>
                <InputText id="firstName" value={editableUser.firstName} onChange={(e) => onInputChange(e, 'firstName')} className="input-field-license" placeholder="First Name" />
            </div>

            <div className="fields">
                <label>Last Name:<span className="required-star">*</span></label>
                <InputText id="lastName" value={editableUser.lastName} onChange={(e) => onInputChange(e, 'lastName')} className="input-field-license" placeholder="Last Name" />
            </div>

            <div className="fields">
                <label>Phone:</label>
                <InputText id="phoneNumber" value={editableUser.phoneNumber} onChange={(e) => onInputChange(e, 'phoneNumber')} className="input-field-license" placeholder="Phone Number" />
            </div>
        </Dialog>

    );
};

export default EditAccountInfo;