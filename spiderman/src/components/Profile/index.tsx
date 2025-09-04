import { Component } from 'react';
import { h } from "preact";
import BaseComponent from "../BaseComponent";
import SiteStore from "../../models/SiteStore";
import TopBar from "../TopBar";
import DropdownMenu from "../DropdownMenu";
import UserInfoTab from "../UserInfoTab";
import SiteModel from '../../models/SiteModel';

export default class Profile extends BaseComponent {
    constructor() {
        super();
    }

    public render(props) {
        return (
            <div>
                {/* <TopBar backOnly={true} /> */}
                <TopBar selectedMenuItem={SiteModel.pageNames.profile} />
                <UserInfoTab />
                <DropdownMenu />
            </div>
        );
    }
}