import BaseComponent from "../BaseComponent";
import { h } from "preact";
import SiteStore from "../../models/SiteStore";
import SiteModel from "../../models/SiteModel";
import SiteConstants from "../../models/SiteConstants";


export class SideBar extends BaseComponent {

	constructor(props) {
		super();

		this.state = {
			isMenuOpen: true,
			activeMenu: 'classes',
			showSupportOptions: false,
			showProgramOptions: false,
			isClassSelected: false
		}
	}

	componentDidMount(): void {
		const rightPanelElement: any = document.querySelector('.main-area');
		rightPanelElement.style["left"] = "220px";
		const selectedMenuItem = this.props.selectedMenuItem || ''

		// MARK: Todo: Remove url and create enum is siteModel, just like in topbar
		const currentPath = window.location.pathname;
		const decodedHash: string = decodeURIComponent(window.location.hash);
		if (selectedMenuItem.includes(SiteModel.pageNames.students)) {
			this.setState({ activeMenu: 'students', isClassSelected: true });
		} else if (selectedMenuItem.includes(SiteModel.pageNames.curriculum)) {
			this.setState({ activeMenu: 'curriculum', isClassSelected: true });
		} else if (selectedMenuItem.includes(SiteModel.pageNames.classDetails)) {
			this.setState({ activeMenu: 'details', isClassSelected: true });
		} else if (selectedMenuItem.includes(SiteModel.pageNames.toolScreen)) {
			this.setState({ activeMenu: 'Tools', isClassSelected: true });
		} else if (currentPath.includes('/reports')) {
			this.setState({ activeMenu: 'reports' });
		} else if (selectedMenuItem.includes(SiteModel.pageNames.supportTicket) ||
		           selectedMenuItem.includes(SiteModel.pageNames.onlineHelp) ||
				   selectedMenuItem.includes(SiteModel.pageNames.gettingStarted)) {
			
			let activeMenu = 'getting-started';
			if( selectedMenuItem.includes(SiteModel.pageNames.supportTicket) ) {
				activeMenu = 'support-ticket';
			}
			else if ( selectedMenuItem.includes(SiteModel.pageNames.onlineHelp) )
			{
				activeMenu = 'online-help';
			}
			this.setState({
				activeMenu: activeMenu,
				showSupportOptions: true
			});
		} else if (selectedMenuItem.includes(SiteModel.pageNames.programs) || selectedMenuItem.includes(SiteModel.pageNames.trashcan)) {
			this.setState({
				activeMenu: selectedMenuItem.includes(SiteModel.pageNames.programs) ? 'program' : 'trashcan',
				showProgramOptions: true
			});
		}
		else {
			this.setState({ activeMenu: 'classes' });
		}
	}

	// menu toggle CSS (width + transition effect)
	public handleToggleMenu = () => {
		if (!this.state.isMenuOpen) {
			setTimeout(() => {
				this.setState({ ...this.state, isMenuOpen: true });
			}, 400);
		} else {
			this.setState({ ...this.state, isMenuOpen: false });
		}

		const leftPanelElement: any = document.querySelector('.side-bar');
		const rightPanelElement: any = document.querySelector('.main-area');
		const leftPanelImages: any = document.querySelectorAll(".side-menu-option img");

		leftPanelElement.style["width"] = this.state.isMenuOpen ? "110px" : "220px";
		rightPanelElement.style["left"] = this.state.isMenuOpen ? "110px" : "220px";
		leftPanelImages.forEach(ele => {
			ele.style["marginLeft"] = this.state.isMenuOpen ? "20px" : "0px";
		});
	}

	handleMenuClick = (menu) => {
		if (menu !== 'reports') {
			this.setState({ activeMenu: menu });
		}
	}

	public handleTinkRcodeClick = async () => {
		this.setState({ tab: SiteConstants.SiteTabs.programs });
		if (SiteStore.impersonateCode) {
			SiteModel.navigateTo(`/${SiteStore.impersonateCode}/dashboard#Programs`);
			window.location.reload();
		} else {
			SiteModel.doChangeTab(SiteConstants.SiteTabs.programs);
		}
	};

	public handleToolScreen = () => {
		SiteModel.goToToolsPage();
	}

	public render(props: any) {
		const { activeMenu, isMenuOpen, isClassSelected } = this.state;
		const selectedMenuItem = this.props.selectedMenuItem || '';
		const isClassPage = ['Classes', 'Class-Details', 'Students', 'Curriculum', 'Tools'].includes(selectedMenuItem);
		const isSupportPage = ['Online-Help', 'Support-Ticket', 'Getting-Started'].includes(selectedMenuItem);
		const isTinkrcodePage = ['Programs', 'Trashcan'].includes(selectedMenuItem);

		// Support Menu
		if (isSupportPage) {
			return (
				<div className="side-bar">
					<div className="sidebar-empty-div"></div>
					<div className={`side-menu-option ${activeMenu === 'getting-started' ? 'sideBarActiveMenu' : ''}`} onClick={() => { SiteModel.gotoGettingStarted(); this.handleMenuClick('getting-started'); }}>
						<img src={activeMenu === 'getting-started' ? "/res/icons/sideBar/blue-icons/getting-started.svg" : "/res/icons/sideBar/getting-started.svg"} />
						{isMenuOpen ? SiteStore.translate("GETTING_STARTED_MENU") : ""}
					</div>
					<div className={`side-menu-option ${activeMenu === 'online-help' ? 'sideBarActiveMenu' : ''}`} onClick={() => { SiteModel.gotoOnlineHelp(); this.handleMenuClick('online-help'); }}>
						<img src={activeMenu === 'online-help' ? "/res/icons/sideBar/blue-icons/support_articles.svg" : "/res/icons/sideBar/support_articles.svg"} />
						{isMenuOpen ? SiteStore.translate("ONLINE_HELP_MENU") : ""}
					</div>
					<div className={`side-menu-option ${activeMenu === 'support-ticket' ? 'sideBarActiveMenu' : ''}`} onClick={() => { SiteModel.goToSupportTicket(); this.handleMenuClick('support-ticket'); }}>
						<img src={activeMenu === 'support-ticket' ? "/res/icons/sideBar/blue-icons/support_ticket.svg" : "/res/icons/sideBar/support_ticket.svg"} />
						{isMenuOpen ? SiteStore.translate("SUPPORT_TICKETS_MENU") : ""}
					</div>
					<div className='side-toggle-menu' onClick={this.handleToggleMenu}>
						<img src={isMenuOpen ? "/res/icons/50/close.png" : "/res/icons/50/open.png"} alt={isMenuOpen ? SiteStore.translate("CLOSE") : SiteStore.translate("OPEN")} />
					</div>
				</div>
			);
		}

		// TinkRcode Menu
		if (isTinkrcodePage) {
			return (
				<div className="side-bar">
					<div className="sidebar-empty-div"></div>
					<div className={`side-menu-option ${activeMenu === 'program' ? 'sideBarActiveMenu' : ''}`} onClick={() => {
						this.handleTinkRcodeClick();
						this.handleMenuClick('program');
					}}>
						<img src={activeMenu === 'program' ? "/res/icons/sideBar/blue-icons/tinkrcode_programs.svg" : "/res/icons/sideBar/tinkrcode_programs.svg"} />
						{isMenuOpen ? SiteStore.translate("PROGRAMS_MENU") : ""}
					</div>
					<div className={`side-menu-option ${activeMenu === 'trashcan' ? 'sideBarActiveMenu' : ''}`} onClick={() => { SiteModel.doChangeTab(SiteConstants.SiteTabs.trashcan); this.handleMenuClick('trashcan'); }}>
						<img src={activeMenu === 'trashcan' ? "/res/icons/sideBar/blue-icons/tinkrcode_trash.svg" : "/res/icons/sideBar/tinkrcode_trash.svg"} />
						{isMenuOpen ? SiteStore.translate("TRASHCAN_MENU") : ""}
					</div>
					<div className='side-toggle-menu' onClick={this.handleToggleMenu}>
						<img src={isMenuOpen ? "/res/icons/50/close.png" : "/res/icons/50/open.png"} alt={isMenuOpen ? SiteStore.translate("CLOSE") : SiteStore.translate("OPEN")} />
					</div>
				</div>
			);
		}

		// Class Menu
		if (isClassPage) {
			return (
				<div className="side-bar">
					<div className="sidebar-empty-div"></div>
					<div className={`side-menu-option ${activeMenu === 'classes' ? 'sideBarActiveMenu' : ''}`} onClick={() => { SiteModel.navigateTo(SiteModel.DefaultPagePaths.classes); this.handleMenuClick('classes'); }}>
						<img src={activeMenu === 'classes' ? "/res/icons/sideBar/blue-icons/classes_main.svg" : "/res/icons/sideBar/classes_main.svg"} alt="Classes Icon" />
						{isMenuOpen ? SiteStore.translate("CLASSES_MENU") : ""}
					</div>

					<div title={!isClassSelected ? SiteStore.translate("SELECT_CLASS_MESSAGE_DETAILS") : ""}
						className={`side-menu-option ${activeMenu === 'details' ? 'sideBarActiveMenu' : ""} ${!isClassSelected ? 'disabled-menu-items' : ''}`}
						onClick={() => isClassSelected && SiteStore.doOpenClassDetails(props.classId)}>
						<img src={isClassSelected ? activeMenu === 'details' ? "/res/icons/sideBar/blue-icons/class-details.svg" : "/res/icons/sideBar/class-details.svg" : "/res/icons/sideBar/gray-icons/class-details.svg"} />
						{isMenuOpen ? SiteStore.translate("CLASS_DETAILS_MENU") : ""}
					</div>

					<div title={!isClassSelected ? SiteStore.translate("SELECT_CLASS_MESSAGE_STUDENTS") : ""}
						className={`side-menu-option ${activeMenu === 'students' ? 'sideBarActiveMenu' : ""} ${!isClassSelected ? 'disabled-menu-items' : ''}`}
						onClick={() => isClassSelected && SiteStore.doOpenClass(props.classId)}>
						<img src={isClassSelected ? activeMenu === 'students' ? "/res/icons/sideBar/blue-icons/students.svg" : "/res/icons/sideBar/students.svg" : "/res/icons/sideBar/gray-icons/students.svg"} />
						{isMenuOpen ? SiteStore.translate("STUDENTS_MENU") : ""}
					</div>

					<div title={!isClassSelected ? SiteStore.translate("SELECT_CLASS_MESSAGE_CURRICULUM") : ""}
						className={`side-menu-option ${activeMenu === 'curriculum' ? 'sideBarActiveMenu' : ""} ${!isClassSelected ? 'disabled-menu-items' : ''}`}
						onClick={() => isClassSelected && SiteStore.doOpenCurriculum(props.classId)}>
						<img src={isClassSelected ? activeMenu === 'curriculum' ? "/res/icons/sideBar/blue-icons/curriculum.svg" : "/res/icons/sideBar/curriculum.svg" : "/res/icons/sideBar/gray-icons/curriculum.svg"} />
						{isMenuOpen ? SiteStore.translate("CURRICULUM_MENU") : ""}
					</div>

					<div title={!isClassSelected ? SiteStore.translate("SELECT_CLASS_MESSAGE_TOOL") : ""}
						className={`side-menu-option ${activeMenu === 'Tools' ? 'sideBarActiveMenu' : ""} ${!isClassSelected ? 'disabled-menu-items' : ''}`}
						onClick={() => isClassSelected && SiteStore.doOpenTools(props.classId)}>
						<img src={isClassSelected ? activeMenu === 'Tools' ? "/res/icons/sideBar/blue-icons/tools.svg" : "/res/icons/sideBar/tools.svg" : "/res/icons/sideBar/gray-icons/tools.svg"} />
						{isMenuOpen ? SiteStore.translate("TOOLS_MENU") : ""}
					</div>

					{/* <div className={`side-menu-option ${activeMenu === 'Tools' ? 'sideBarActiveMenu' : ''}`} onClick={this.handleToolScreen}>
						<img src={activeMenu === 'Tools' ? "/res/icons/sideBar/blue-icons/classes_main.svg" : "/res/icons/sideBar/classes_main.svg"} alt="Classes Icon" />
						{isMenuOpen ? SiteStore.translate("CLASSES_MENU") : ""}
					</div> */}

					{/* <div title={SiteStore.translate("COMING_SOON")} className="side-menu-option disabled-menu-items">
						<img src="/res/icons/sideBar/gray-icons/reports.svg" />
						{isMenuOpen ? SiteStore.translate("REPORTS_MENU") : ""}
					</div> */}

					<div className='side-toggle-menu' onClick={this.handleToggleMenu}>
						<img src={isMenuOpen ? "/res/icons/50/close.png" : "/res/icons/50/open.png"} alt={isMenuOpen ? SiteStore.translate("CLOSE") : SiteStore.translate("OPEN")} />
					</div>
				</div>
			);
		}
		return (
			<div></div>
		)
	}
}

export default SideBar;
