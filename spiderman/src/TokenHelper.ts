import SiteStore from "./models/SiteStore";
import Swal from 'sweetalert2';
import moment = require("moment");
import { jwtDecode } from "jwt-decode";

export default class TokenHelper {
	public static getAccessToken() {
		return localStorage.getItem("access_token")
			? localStorage.getItem("access_token")
			: null;
	}

	public static setSessionTimeoutTimer = () => {
		const jwtToken = localStorage.getItem('access_token');

		if (jwtToken && jwtToken != "null") {
			// Decode the token to get payload
			const decodedToken: any = jwtDecode(jwtToken);

			// Get the current time
			const currentTime = Date.now() / 1000; // in seconds

			// Calculate the remaining time until expiration
			const timeUntilExpiration = (decodedToken.exp - currentTime) * 1000; // in milliseconds

			if (timeUntilExpiration > 0) {
				// Set a timeout for the exact expiration time
				setTimeout(SiteStore.doTimeout, timeUntilExpiration);
			} else {
				SiteStore.doSignOut();
			}
		}
	}

	public static errorHandlerSignout(response: any) {
		if (response.status == 401) {
			SiteStore.doSignOut();
			return true;
		} else if (response.status == 500 || response.status == 403) {
			return true;
		}
		// If the server returns a 412 Precondition Failed, notify the user with a Swal warning and sign them out.
		else if (response.status == 412) {
			Swal.fire({
				title: 'Permission Error',
				text: "Please login again..",
				icon: 'warning',
				showConfirmButton: false,
				timer: 5000
			}).then(() => {
				SiteStore.doSignOut();
			});
			return true;
		} else {
			return false;
		}
	}

	public static getheader() {
		return new Headers({
			"Content-type": "application/json",
			"Authorization": `Bearer ${TokenHelper.getAccessToken()}`,
			"Session": TokenHelper.getSessionId()
		});
	}

	public static formatDate(date) {
		return date ? moment(date).format('MM-DD-YYYY') : "N/A";
	}

	public static formatDatetime(date) {
		return date ? moment(date).format('MM-DD-YYYY h:mm:ss a') : "N/A";
	}

	public static getColorFromName(name) {
		const randomColors = [
			"#FFB6C1", // Light Pink
			"#87CEFA", // Light Sky Blue
			"#90EE90", // Light Green
			"#FFFFE0", // Light Yellow
			"#F08080", // Light Coral
			"#E6E6FA", // Light Lavender
			"#FFDAB9", // Light Peach
			"#E0FFFF", // Light Cyan
			"#FFA07A", // Light Salmon
			"#D3D3D3"  // Light Gray
		];

		const charIndex = name.charCodeAt(0) % randomColors.length;
		return randomColors[charIndex];
	};

	// Generates a unique 16-character string
	public static generateUniqueString = () => {
		const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
		const randomLength = 10; // Use 10 random characters
		let randomPart = '';
		for (let i = 0; i < randomLength; i++) {
			randomPart += characters.charAt(Math.floor(Math.random() * characters.length));
		}
		// Append the first 6 characters of the timestamp in base-36
		const uniquePart = Date.now().toString(36).slice(-6);
		return randomPart + uniquePart;
	}

	// Function to store session_id in local storage with a timestamp
	public static storeSessionId = (sessionId: string) => {
		const sessionData = {
			id: sessionId,
			timestamp: Date.now()
		};
		localStorage.setItem('sessionData', JSON.stringify(sessionData));
	}

	// Function to get the session_id, ensuring no repetition
	public static getSessionId = () => {
		const sessionData = localStorage.getItem('sessionData');
		if (sessionData) {
			const { id, timestamp } = JSON.parse(sessionData);
			const thirtyMinutes = 30 * 60 * 1000;
			if (Date.now() - timestamp < thirtyMinutes) {
				TokenHelper.storeSessionId(id);
				return id; // Return the existing session_id if it is still valid
			}
		}

		// Generate a new session_id and store it
		const newSessionId = TokenHelper.generateUniqueString();
		TokenHelper.storeSessionId(newSessionId);
		return newSessionId;
	}
}
