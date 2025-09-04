import { h } from "preact";
import { Toast } from 'primereact/toast';
import SiteConstants from "../../models/SiteConstants";
import SiteStore from "../../models/SiteStore";
import BaseComponent from "../BaseComponent";


export class ProgramTile extends BaseComponent {
    private timer: ReturnType<typeof setTimeout> | null = null;
    private extraCommands: boolean = false;
    private clicks: number = 0;
    private toast: Toast | null = null;
    static readonly isPythonBlockProgram: ReadonlySet<string> = new Set(['TC_V2_B', 'TC_V2_T', 'TC_V2_BT']);

    public clickTile(id: any, projectName: string, e: Event) {
        if (this.timer) {
            clearTimeout(this.timer);
            this.timer = null;
        }
        this.clicks++;

        if (this.clicks == 3) {
            this.clicks = 0;
            if (this.extraCommands) {
                let confirmation = window.prompt(`Enter command.`);
                if (confirmation) {
                    if (confirmation.toLowerCase() === "lock") {
                        SiteStore.doLock(id, true);
                    }
                    else if (confirmation.toLowerCase() === "unlock") {
                        SiteStore.doLock(id, false);
                    }
                    else if (confirmation.toLowerCase() === "duplicate") {
                        SiteStore.doDuplicate(id, projectName + " COPY");
                    }
                }
            }
        }
        else {
            this.timer = setTimeout(() => {
                SiteStore.doOpen(id);
            }, 250);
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

    public clickRename(id: any, projectName: string, e: Event) {
        e.stopPropagation();
        SiteStore.swalInputPopup(
            `${SiteStore.translate("ENTER_NEW_NAME")} "${projectName}"`,
            "text",
            "",
            "",
            true,
            SiteStore.translate("RENAME"),
            SiteStore.translate("CANCEL"),
            (name) => {
                if (name !== null && SiteStore.isValidProjectName(name)) {
                    SiteStore.doRename(id, name);
                }
                else {
                    SiteStore.openSwalOkPopup(SiteStore.translate("INVALID_PROGRAM_NAME"), SiteConstants.swalIcons.error)
                }
            },
            SiteStore.translate("PLEASE_ENTER_THE_NAME"),
            false
        );
    }

    // Delete a project from programs to trashcan using project_id and userId(to support impersonation)
    public clickDelete(id: any, userId: string, projectName: string, e: Event) {
        e.stopPropagation();
        SiteStore.swalInputPopup(
            `${SiteStore.translate("DELETE_CONFIRM")} "${projectName}"?\n`,
            "text",
            "",
            SiteStore.translate("TYPE_DELETE"),
            true,
            SiteStore.translate("DELETE"),
            SiteStore.translate("CANCEL"),
            (inputValue) => {
                if (inputValue !== null && inputValue.toLowerCase() === "delete") {
                    SiteStore.doDelete(id, userId);
                }
                else {
                    SiteStore.openSwalOkPopup(SiteStore.translate("CHECK_SPELLING"), SiteConstants.swalIcons.warning)
                }
            },
            SiteStore.translate("CHECK_SPELLING"),
        );
    }

    public clickDuplicate(id: any, projectName: string, e: Event) {
        e.stopPropagation();
        let confirmation = window.prompt(SiteStore.translate("ENTER_SKETCH_NAME"));
        if (confirmation) {
            SiteStore.doDuplicate(id, confirmation);
        }
    }

    // Restore a project from trashcan using project_id and userId(to support impersonation)
    public clickRestore(id: any, userId: string, e: Event) {
        e.stopPropagation();
        SiteStore.doRestore(id, userId);
    }

    private stopPropagation = (e: Event) => {
        e.stopPropagation();
    };

    public render(props: any) {
        let id = props.id;
        let deleteIcon;
        this.extraCommands = props.extraCommands;

        if (props.deleteable) {
            deleteIcon = <img
                src="/res/close.svg" width="12" height="12"
                class="tile-delete-icon"
                onClick={this.clickDelete.bind(this, id, props.userId, props.name)}
            />;
        }

        let menuItem;
        if (props.renameable && !props.readOnly) {
            menuItem = <div
                class="tile-menu-item font-primary"
                onClick={this.clickRename.bind(this, id, props.name)}
            >{SiteStore.translate("RENAME")}</div>;
        }
        else if (props.restoreable) {
            menuItem = <div
                class="tile-menu-item"
                onClick={this.clickRestore.bind(this, id, props.userId)}
            >{SiteStore.translate("RESTORE")}</div>
        }

        let tileClickHandler;
        if (props.openable) {
            tileClickHandler = this.clickTile.bind(this, id, props.name);
        }
        let readOnly;
        if (props.readOnly) {
            readOnly = <img src="/res/locked.png" width="12" height="12" class="tile-readonly-icon" />
        }

        let pythonIcon;

        const lang = String(props.language || '').toUpperCase();

        if (lang && ProgramTile.isPythonBlockProgram.has(lang)) {
            pythonIcon = (
                <img
                    src="/res/Python.png"
                    width="30"
                    height="30"
                    class="tile-python-icon"
                    alt="Python"
                />
            );
        }

        return (
            <div class="tile-item" onClick={tileClickHandler}>
                {deleteIcon}
                {readOnly}
                {pythonIcon}
                <div class="tile-title">{props.name}</div>
                <img class="tile-icon" src={`/res/icons/sketchProjectTypes/${props.icon}.svg`} />
                <div class="tile-type">{props.project_name}</div>
                <div class="tile-menu-bar">
                    {menuItem}
                </div>
                <div className="toast-container" onClick={this.stopPropagation}>
                    <Toast ref={el => this.toast = el} />
                </div>
            </div>);
    }
}

export default ProgramTile;
