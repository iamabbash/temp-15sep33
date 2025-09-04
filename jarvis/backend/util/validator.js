// validator.js
const { log } = require('../util/logger.js');
const fs = require('fs');
const path = require('path');
const Filter = require('@thisshu/bad-words');
const { logEnum } = require('../util/constants.js');
const moment = require('moment');

class Validator {
	constructor() {
		this.MIN_USERNAME_LENGTH = 5;
		this.MAX_USERNAME_LENGTH = 255;
		this.USERNAME_REGEX = /^[a-zA-Z0-9_]+$/;
		this.EMAIL_REGEX = /^[^@]+@[^@]+$/;
		this.MAX_EMAIL_LENGTH = 255;
		this.MIN_PASSWORD_LENGTH = 3;
		this.COMMON_PASSWORDS = {};
		this.BAD_WORDS = new Filter();

		let wordsToAdd = ["stupid", "idiot", "dumb", "dummy", "jerk"];
		this.BAD_WORDS.addWords(...wordsToAdd);

		const passwordsFile = "data/10k-most-common.txt";

		let commonPasswordFilePath = path.resolve(passwordsFile);
		let commonPasswordsData = fs.readFileSync(commonPasswordFilePath, 'utf8');

		if (!commonPasswordsData) {
			log(logEnum.info, "Unable to load common passwords file.");
		} else {
			let lineEntries = commonPasswordsData.split(/\W+/);
			log(logEnum.info, "Loaded " + (lineEntries.length - 1) + " common passwords.");
			for (let idx = 0; idx < lineEntries.length; idx++) {
				let passwordKey = '$' + lineEntries[idx];
				this.COMMON_PASSWORDS[passwordKey] = true;
			}
		}
	}

	email(email) {
		if (email.length < 3 || email.length > this.MAX_EMAIL_LENGTH) {
			return false;
		}
		return this.EMAIL_REGEX.test(email);
	}

	username(username) {
		if (username.length < this.MIN_USERNAME_LENGTH) {
			return false;
		}

		if (username.length > this.MAX_USERNAME_LENGTH) {
			return false;
		}

		if (username.indexOf('@') >= 0) {
			return false;
		}

		if (!this.USERNAME_REGEX.test(username)) {
			return false;
		}

		return true;
	}

	passwordLength(password) {
		// good if password is long enough
		return (password.length >= this.MIN_PASSWORD_LENGTH)
	}

	passwordCommon(password) {
		return true;
	}

	passwordMatch(password1, password2) {
		// good if passwords are equal
		return (password1 === password2);
	}

	isProfane(input) {
		return this.BAD_WORDS.isProfane(input);
	}

	validateBulkLicenseData = (record, organizationList, projectTypes, curriculumList) => {
		const dateFormat = 'MM/DD/YYYY';

		// check if organization exist in db
		if (!organizationList.some(org => org.org_name.toLowerCase() === record.Organization_Name.toLowerCase())) {
			return "INVALID_ORGANIZATION";
		}

		// check if project type exist in db
		if (!projectTypes.some(proj => proj.project_name.toLowerCase() === record.Project_Type.toLowerCase())) {
			return "INVALID_PROJECT_TYPE";
		}

		// check if curriculum exist in db
		if (record.Curriculum_Version) {
			if (!curriculumList.some(curr =>
				curr.project_name.toLowerCase() === record.Project_Type.toLowerCase() &&
				curr.curriculum_version.toLowerCase() === record.Curriculum_Version.toLowerCase())
			) {
				return "INVALID_CURRICULUM";
			}
		}

		// check if startdate is invalid date
		if (!moment(record.Start_Date, dateFormat, true).isValid()) {
			return "INVALID_START_DATE";
		}

		// check if end date is invalid date
		if (!moment(record.End_Date, dateFormat, true).isValid()) {
			return "INVALID_END_DATE";
		}

		// check if no of licenses is present & not less than 0
		if (record.Num_Of_License < 0 || isNaN(record.Num_Of_License)) {
			return "INVALID_NUM";
		}

		// to check if start date is after end date
		if (moment(record.Start_Date).isAfter(record.End_Date)) {
			return "INVALID_DATES";
		}

		return false;
	}

	validateSingleLicense = (orgId, projectId, startDate, endDate, numLicense) => {

		// check if organization id is present
		if (!orgId) {
			return "INVALID_ORG_ID"
		}

		// check is project id exist & is a number
		if (!projectId || isNaN(projectId)) {
			return "INVALID_PROJECT_ID";
		}

		// check if startdate is invalid date
		if (!moment(startDate).isValid()) {
			return "INVALID_START_DATE";
		}

		// check if end date is invalid date
		if (!moment(endDate).isValid()) {
			return "INVALID_END_DATE";
		}

		// check if no of licenses is present & not less than 0
		if (numLicense < 0 || isNaN(numLicense)) {
			return "INVALID_NUM";
		}

		// to check if start date is after end date
		if (moment(startDate).isAfter(endDate)) {
			return "INVALID_DATES";
		}

		return false;
	}

	// Validation functions for add_multiple_users_in_class API
	validateClassCode = (classCode) => {
		const trimmedClassCode = classCode.trim();

		if (trimmedClassCode.length !== 5) {
			return { isValid: false, error: 'Class code must be exactly 5 digits long' };
		}

		// Check if it's a valid 5-digit number
		const numericValue = Number(trimmedClassCode);
		if (Number.isNaN(numericValue)) {
			return { isValid: false, error: 'Class code must be a valid 5-digit number' };
		}

		return { isValid: true, value: trimmedClassCode };
	}

	validateProjectCode = (projectCode) => {
		const trimmedProjectCode = projectCode.trim();
		if (trimmedProjectCode.length === 0) {
			return { isValid: false, error: 'Project code cannot be empty' };
		}

		if (trimmedProjectCode.length !== 5) {
			return { isValid: false, error: 'Project code must be exactly 5 digits long' };
		}

		// Check if it's a valid 5-digit number
		const numericValue = Number(trimmedProjectCode);
		if (Number.isNaN(numericValue)) {
			return { isValid: false, error: 'Project code must be a valid 5-digit number' };
		}

		return { isValid: true, value: trimmedProjectCode };
	}

	validateStudentName = (studentName) => {
		if (!studentName || typeof studentName !== 'string') {
			return { isValid: false, error: 'Student name is required and must be a string' };
		}

		const trimmedStudentName = studentName.trim();
		if (trimmedStudentName.length === 0) {
			return { isValid: false, error: 'Student name cannot be empty' };
		}

		if (trimmedStudentName.length > 50) {
			return { isValid: false, error: 'Student name cannot exceed 50 characters' };
		}

		return { isValid: true, value: trimmedStudentName };
	}

	validateUsersArray = (usersArray) => {
		if (!usersArray || !Array.isArray(usersArray)) {
			return { isValid: false, error: 'Users must be provided as an array' };
		}

		if (usersArray.length === 0) {
			return { isValid: false, error: 'Users array cannot be empty' };
		}

		if (usersArray.length > 30) {
			return { isValid: false, error: 'Cannot add more than 30 users at once' };
		}

		const validationResults = [];
		const projectCodeSet = new Set();
		const validationErrors = {
			duplicate_codes: [],
			empty_names: [],
			empty_codes: [],
			invalid_codes: []
		};

		// First pass: collect all valid project codes and check for duplicates
		for (let i = 0; i < usersArray.length; i++) {
			const user = usersArray[i];

			if (!user || typeof user !== 'object') {
				return { isValid: false, error: `User at index ${i} must be an object` };
			}

			// Validate project code first
			const projectCodeValidation = this.validateProjectCode(user.projectCode);
			if (projectCodeValidation.isValid) {
				// Check for duplicate project codes within the array
				if (projectCodeSet.has(projectCodeValidation.value)) {
					validationErrors.duplicate_codes.push({
						index: i,
						code: projectCodeValidation.value,
						name: user.studentName || ''
					});
				} else {
					projectCodeSet.add(projectCodeValidation.value);
				}
			}
		}

		// Second pass: validate individual fields and collect other errors
		for (let i = 0; i < usersArray.length; i++) {
			const user = usersArray[i];

			// Validate student name (empty name should be an error)
			const studentNameValidation = this.validateStudentName(user.studentName);
			if (!studentNameValidation.isValid) {
				validationErrors.empty_names.push({
					index: i,
					code: user.projectCode || '',
					name: user.studentName || ''
				});
			}

			// Validate project code
			const projectCodeValidation = this.validateProjectCode(user.projectCode);
			if (!projectCodeValidation.isValid) {
				if (projectCodeValidation.error.includes('cannot be empty')) {
					validationErrors.empty_codes.push({
						index: i,
						code: user.projectCode || '',
						name: user.studentName || ''
					});
				} else {
					validationErrors.invalid_codes.push({
						index: i,
						code: user.projectCode || '',
						name: user.studentName || ''
					});
				}
			}

			validationResults.push({
				projectCode: projectCodeValidation.isValid ? projectCodeValidation.value : (user.projectCode || ''),
				studentName: studentNameValidation.isValid ? studentNameValidation.value : (user.studentName || '')
			});
		}

		// Check if there are any validation errors
		const hasErrors = validationErrors.duplicate_codes.length > 0 ||
			validationErrors.empty_names.length > 0 ||
			validationErrors.empty_codes.length > 0 ||
			validationErrors.invalid_codes.length > 0;

		if (hasErrors) {
			return {
				isValid: false,
				validationErrors: validationErrors,
				error: 'Input validation errors found'
			};
		}

		return { isValid: true, value: validationResults };
	}

}

module.exports = new Validator();
