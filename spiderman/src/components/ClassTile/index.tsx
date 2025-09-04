import { h } from "preact";
import SiteStore from "../../models/SiteStore";
import BaseComponent from "../BaseComponent";

export class ClassTile extends BaseComponent {
    public clickTile(id: any, e: Event) {
        e.stopPropagation();
        if (this.props.fromCurriculum) {
            sessionStorage.removeItem('fromCurriculum');
            window.location.href = window.location.origin + '/class/' + id + '/curriculum';
        } else {
            SiteStore.doOpenClassDetails(id);
        }
    }

    public clickEdit(id: any, projectName: string, e: Event) {
        e.stopPropagation();
        document.location.href = '/class/edit/' + id;
    }

    public render(props: any) {
        let id = props.id;
        let deleteIcon;

        let menuItem;
        if (props.renameable) {
            menuItem = <div
                class="tile-menu-item font-primary"
                onClick={this.clickEdit.bind(this, id, props.name)}
            >{SiteStore.translate("EDIT")}</div>;
        }

        let tileClickHandler;
        if (props.openable) {
            tileClickHandler = this.clickTile.bind(this, id);
        }

        const iconPath = `/res/icons/classProjectTypes/${props.projectIconName ? props.projectIconName : "default"}.png`;

        return (
            <div class="tile-item" onClick={tileClickHandler}>
                {deleteIcon}
                <div class="tile-title">{props.name}</div>
                <div class="tile-type">{SiteStore.translate("TYPE")}: {props.project_name}</div>
                <img class="tile-icon" src={iconPath}
                    onError={({ currentTarget }) => {
                        currentTarget.onerror = null; // prevents infinite looping
                        currentTarget.src = `/res/icons/classProjectTypes/default.png`;
                    }} />
                <div class="tile-menu-bar">
                    {menuItem}
                </div>
            </div>
        );
    }
}

export default ClassTile;
