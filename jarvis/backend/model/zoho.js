

const axios = require('axios');
const env = require('../util/env');
const { log } = require('../util/logger');
const { logEnum, zohoEnum } = require('../util/constants');
const FormData = require('form-data');

const departmentId = "356560000000006907";
const SCOPE = 'Desk.tickets.ALL,Desk.contacts.READ,Desk.contacts.WRITE,Desk.contacts.CREATE,Desk.contacts.UPDATE,Desk.tasks.ALL,Desk.basic.READ,Desk.basic.CREATE,Desk.settings.ALL,Desk.search.READ,Desk.events.ALL,Desk.articles.READ';

class ZohoDesk {

	constructor() {
		this.baseURL = 'https://desk.zoho.com/api/v1/';
		this.apiToken = "";
		this.orgId = 682446303;
	}

	async refreshToken() {
		try {
			const response = await axios.post(`https://accounts.zoho.com/oauth/v2/token`, null, {
				params: {
					refresh_token: env.ZOHO_DESK_REFRESH_TOKEN,
					client_id: env.ZOHO_DESK_CLIENT_ID,
					client_secret: env.ZOHO_DESK_CLIENT_SECRET,
					scope: SCOPE,
					grant_type: 'refresh_token'
				}
			});
			if (response.status == 200) {
				log(logEnum.info, "🚀 ~ ZohoDesk ~ refreshingToken: " + response.data.access_token);
				this.apiToken = `Zoho-oauthtoken ${response.data.access_token}`;
			}
		} catch (error) {
			log(logEnum.error, 'Error refreshing token from Zoho:' + error);
			throw error;
		}
	}

	async getTickets() {
		try {
			const response = await axios.get(`${this.baseURL}tickets?include=contacts,assignee,departments,team,isRead`, {
				headers: {
					'Authorization': this.apiToken,
					'orgId': this.orgId
				}
			});
			return response.data;
		} catch (error) {
			if (error.response && error.response.status === 401) {
				await this.refreshToken();
				return this.getTickets();
			} else {
				log(logEnum.error, 'Error getting tickets from Zoho:' + JSON.stringify(error.data));
				throw error;
			}
		}
	}

	async getTicketById(id) {
		try {
			const response = await axios.get(`${this.baseURL}tickets/${id}`, {
				headers: {
					'Authorization': this.apiToken,
					'orgId': this.orgId
				}
			});
			return response.data;
		} catch (error) {
			if (error.response && error.response.status === 401) {
				await this.refreshToken();
				return this.getTicketById(id);
			} else {
				log(logEnum.error, 'Error getting ticket from Zoho:' + JSON.stringify(error.data));
				throw error;
			}
		}
	}

	async getArticles() {
		try {
			const response = await axios.get(`${this.baseURL}articles`, {
				headers: {
					'Authorization': this.apiToken,
					'orgId': this.orgId
				}
			});
			return response.data;
		} catch (error) {
			if (error.response && error.response.status === 401) {
				await this.refreshToken();
				return this.getArticles();
			} else {
				log(logEnum.error, 'Error fetching articles from Zoho:' + JSON.stringify(error.data));
				throw error;
			}
		}
	}

	async getArticleById(id) {
		try {
			const response = await axios.get(`${this.baseURL}articles/${id}`, {
				headers: {
					'Authorization': this.apiToken,
					'orgId': this.orgId
				}
			});
			return response.data;
		} catch (error) {
			if (error.response && error.response.status === 401) {
				await this.refreshToken();
				return this.getArticleById(id);
			} else {
				log(logEnum.error, 'Error getting article from Zoho:' + JSON.stringify(error.data));
				throw error;
			}
		}
	}

	async getCategories() {
		try {
			const response = await axios.get(`${this.baseURL}kbRootCategories`, {
				headers: {
					'Authorization': this.apiToken,
					'orgId': this.orgId
				}
			});
			return response.data;
		} catch (error) {
			if (error.response && error.response.status === 401) {
				await this.refreshToken();
				return this.getCategories();
			} else {
				log(logEnum.error, 'Error fetching categories from Zoho:' + JSON.stringify(error.response.data));
				throw error;
			}
		}
	}

	async searchContact(email) {
		try {
			const response = await axios.get(`${this.baseURL}contacts/search?email=${email}`, {
				headers: {
					'Authorization': this.apiToken,
					'orgId': this.orgId
				}
			});
			return response.status == 200 ? response.data.data[0] : null;
		} catch (error) {
			if (error.response && error.response.status === 401) {
				await this.refreshToken();
				return this.searchContact(email);
			} else {
				log(logEnum.error, 'Error fetching contact from Zoho:' + JSON.stringify(error.response.data));
				throw error;
			}
		}
	}

	async createTicket(ticketData) {
		try {
			const postjson = {
				...ticketData,
				"departmentId": departmentId
			}

			const response = await axios.post(`${this.baseURL}tickets`, postjson, {
				headers: {
					'Authorization': this.apiToken,
					'orgId': this.orgId
				}
			});
			return response.data;
		} catch (error) {
			if (error.response && error.response.status === 401) {
				await this.refreshToken();
				return this.createTicket(ticketData);
			} else {
				log(logEnum.error, 'Error creating ticket from Zoho:' + JSON.stringify(error.response.data));
				throw error;
			}
		}
	}

	async uploadFile(file) {
		try {
			const formData = new FormData();
			formData.append('file', file.buffer, {
				filename: file.originalname
			});

			const response = await axios.post(`${this.baseURL}uploads`, formData, {
				headers: {
					'Content-Type': 'multipart/form-data',
					'Authorization': this.apiToken,
					'orgId': this.orgId
				}
			});
			return response.data;
		} catch (error) {
			if (error.response && error.response.status === 401) {
				await this.refreshToken();
				return this.uploadFile(file);
			} else {
				log(logEnum.error, 'Error creating attachment from Zoho:' + JSON.stringify(error.response.data));
				throw error;
			}
		}
	}

	async createTicketReply(ticketId, description, myEmail, emailTo, attachmentIds) {
		try {
			const postjson = {
				channel: "EMAIL",
				attachmentIds: attachmentIds || [],
				to: emailTo != 'null' && emailTo ? emailTo : zohoEnum.zohoEmail,
				fromEmailAddress: zohoEnum.defaultEmail, // myEmail,
				content: description,
				isForward: "true",
				isPrivate: "false"
			}

			const response = await axios.post(`${this.baseURL}tickets/${ticketId}/sendReply`, postjson, {
				headers: {
					'Authorization': this.apiToken,
					'orgId': this.orgId
				}
			});
			return response.data;
		} catch (error) {
			if (error.response && error.response.status === 401) {
				await this.refreshToken();
				return this.createTicketReply(ticketId, description, myEmail, emailTo, attachmentIds);
			} else {
				log(logEnum.error, 'Error creating thread from Zoho:' + JSON.stringify(error.response.data));
				throw error.response.data;
			}
		}
	}

	async searchTicket(email) {
		try {
			const response = await axios.get(`${this.baseURL}tickets/search?limit=50&email=${email}`, {
				headers: {
					'Authorization': this.apiToken,
					'orgId': this.orgId
				}
			});
			return response.status == 200 ? response.data : null;
		} catch (error) {
			if (error.response && error.response.status === 401) {
				await this.refreshToken();
				return this.searchTicket(email);
			} else {
				log(logEnum.error, 'Error fetching ticket from Zoho:' + JSON.stringify(error.response.data));
				throw error;
			}
		}
	}

	async searchArticle(tags) {
		try {
			const response = await axios.get(`${this.baseURL}articles/search?tag=${tags}&limit=100`, {
				headers: {
					'Authorization': this.apiToken,
					'orgId': this.orgId
				}
			});
			return response.status == 200 ? response.data : null;
		} catch (error) {
			if (error.response && error.response.status === 401) {
				await this.refreshToken();
				return this.searchArticle(tags);
			} else {
				log(logEnum.error, 'Error fetching article from Zoho:' + JSON.stringify(error.response.data));
				throw error;
			}
		}
	}

	async createContact(record) {
		try {
			const postjson = {
				firstName: record.firstName,
				lastName: record.lastName,
				email: record.userEmail,
				phone: record.phoneNumber
			}

			const response = await axios.post(`${this.baseURL}contacts`, postjson, {
				headers: {
					'Authorization': this.apiToken,
					'orgId': this.orgId
				}
			});
			return response.data;
		} catch (error) {
			if (error.response && error.response.status === 401) {
				await this.refreshToken();
				return this.createContact(record);
			} else {
				log(logEnum.error, 'Error creating contact from Zoho:' + JSON.stringify(error.response.data));
				throw error;
			}
		}
	}

	async addAttachmentToTicket(ticketId, file) {
		const formData = new FormData();
		formData.append('file', file.buffer, {
			filename: file.originalname
		})
		try {
			const response = await axios.post(`${this.baseURL}tickets/${ticketId}/attachments?isPublic=true`, formData, {
				headers: {
					'Content-Type': 'multipart/form-data',
					'Authorization': this.apiToken,
					'orgId': this.orgId
				}
			});
			return response.data;
		} catch (error) {
			if (error.response && error.response.status === 401) {
				await this.refreshToken();
				return this.addAttachmentToTicket(ticketId, file);
			} else {
				log(logEnum.error, 'Error adding attachment from Zoho:' + JSON.stringify(error.response.data));
				throw error;
			}
		}
	}

	async getAttachmentListTicket(ticketId) {
		try {
			const response = await axios.get(`${this.baseURL}tickets/${ticketId}/attachments`, {
				headers: {
					'Authorization': this.apiToken,
					'orgId': this.orgId
				}
			});
			return response.data;
		} catch (error) {
			if (error.response && error.response.status === 401) {
				await this.refreshToken();
				return this.getAttachmentListTicket(ticketId);
			} else {
				log(logEnum.error, 'Error getting attachments from Zoho:' + JSON.stringify(error.response.data));
				throw error;
			}
		}
	}

	async getThreadListByTicketId(ticketId) {
		try {
			const response = await axios.get(`${this.baseURL}tickets/${ticketId}/threads`, {
				headers: {
					'Authorization': this.apiToken,
					'orgId': this.orgId
				}
			});
			// Filter out threads with status 'SUCCESS'
			const filteredThreads = response.data.data.filter(thread => thread.status === 'SUCCESS');

			return {
				...response.data,
				data: filteredThreads
			};
		} catch (error) {
			if (error.response && error.response.status === 401) {
				await this.refreshToken();
				return this.getThreadListByTicketId(ticketId);
			} else {
				log(logEnum.error, 'Error getting thread from Zoho:' + JSON.stringify(error.response.data));
				throw error;
			}
		}
	}

	async getThreadByThreadId(ticketId, threadId) {
		try {
			const response = await axios.get(`${this.baseURL}tickets/${ticketId}/threads/${threadId}`, {
				headers: {
					'Authorization': this.apiToken,
					'orgId': this.orgId
				}
			});
			return response.data;
		} catch (error) {
			if (error.response && error.response.status === 401) {
				await this.refreshToken();
				return this.getThreadByThreadId(ticketId, threadId);
			} else {
				log(logEnum.error, 'Error getting thread from Zoho:' + JSON.stringify(error.response.data));
				throw error;
			}
		}
	}

	async getCommentListTicket(ticketId) {
		try {
			const response = await axios.get(`${this.baseURL}tickets/${ticketId}/comments`, {
				headers: {
					'Authorization': this.apiToken,
					'orgId': this.orgId
				}
			});
			return response.data;
		} catch (error) {
			if (error.response && error.response.status === 401) {
				await this.refreshToken();
				return this.getCommentListTicket(ticketId);
			} else {
				log(logEnum.error, 'Error getting comments from Zoho:' + JSON.stringify(error.response.data));
				throw error;
			}
		}
	}

	async getAttachmentById(ticketId, attachmentId) {
		const url = `${this.baseURL}tickets/${ticketId}/attachments/${attachmentId}/content`;
		try {
			const response = await axios.get(url, {
				headers: {
					'Authorization': this.apiToken,
					'orgId': this.orgId,
				},
				responseType: 'blob',
			});

			if (response.status !== 200) {
				throw new Error('Failed to fetch attachment');
			}
			return URL.createObjectURL(response.data);
		} catch (error) {
			if (error.response && error.response.status === 401) {
				await this.refreshToken();
				return this.getAttachmentById(ticketId, attachmentId);
			} else {
				log(logEnum.error, 'Error fetching attachment from Zoho:' + JSON.stringify((error.response && error.response.data) ? error.response.data : error.message));
				throw error;
			}
		}
	}
}

module.exports = new ZohoDesk();
