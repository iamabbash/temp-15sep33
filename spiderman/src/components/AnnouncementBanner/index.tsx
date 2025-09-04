import { h } from "preact";
import BaseComponent from "../BaseComponent";
import SiteStore from "../../models/SiteStore";


const Banner = ({ announcement }) => {
	const bannerStyle = {
		backgroundColor: announcement.color || "rgb(230 146 33)",
		display: "flex",
		justifyContent: "center",
		alignItems: "center",
		height: "60px",
		width: "100%",
		zIndex: 7,
		position: "relative",
		fontSize: "16px",
		padding: "0 10px"
	}

	const btnStyle = {
		backgroundColor: '#33578B',
		color: "white",
		padding: '10px 20px',
		borderRadius: "5px",
		cursor: "pointer",
		border: "none"
	}

	const bannerMessageStyle = {
		margin: "0 40px",
		color: "white"
	}

	const iconPath = announcement.icon == "Warning" ? '/res/icons/32/warning.svg' : (announcement.icon == "Error") ? '/res/icons/32/error.svg' : '/res/icons/32/announcement_white.svg';

	// handles file opening from banner
	const openFile = async () => {
		const fileObject = JSON.parse(announcement.file_object);
		const byteCharacters = atob(fileObject.buffer);
		const byteNumbers = new Array(byteCharacters.length);
		for (let i = 0; i < byteCharacters.length; i++) {
			byteNumbers[i] = byteCharacters.charCodeAt(i);
		}
		const byteArray = new Uint8Array(byteNumbers);
		const blob = new Blob([byteArray], { type: fileObject.mimetype });
		const blobUrl = URL.createObjectURL(blob);

		// Open the URL in a new tab
		window.open(blobUrl, '_blank');
	}

	return (
		<div style={bannerStyle}>
			{announcement.icon && <img src={iconPath} width={announcement.icon == "Warning" ? '40' : '50'} />}
			<span style={bannerMessageStyle}>{announcement.announcement_message}</span>
			{announcement.file_object && <button onClick={openFile} style={btnStyle}>{announcement.file_btn_text ? announcement.file_btn_text : SiteStore.translate("SEE_MORE")}</button>}
		</div>
	)
}


export default class AnnouncementBanner extends BaseComponent {
	constructor() {
		super();
		this.fetchAnouncement();
	}

	// get announcement,if any
	fetchAnouncement = async () => {
		const announcement = await SiteStore.getActiveAnnouncement()
		this.setState({ announcement });
		sessionStorage.setItem('announcement', announcement.announcement_id ? 'true' : 'false');
	}


	public render(props) {
		return (
			this.state.announcement && this.state.announcement.display_location?.includes(props.position) &&
			<Banner announcement={this.state.announcement} />
		);
	}
}