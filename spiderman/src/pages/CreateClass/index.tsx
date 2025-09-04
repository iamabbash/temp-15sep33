import 'preact/debug';
import { h } from 'preact';
import TopBar from "../../components/TopBar";
import SiteStore from "../../models/SiteStore";
import { Component } from "react";
import TokenHelper from '../../TokenHelper';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { Toast } from 'primereact/toast';
import SiteModel from '../../models/SiteModel';
import FoodConstants from '../../models/FoodConstants';
import { Calendar } from 'primereact/calendar';

export class CreateClass extends Component<any, any> {
	private toast: Toast | null = null;
	private shapes = Object.values(FoodConstants.foods);

	constructor(props) {
		super(props);
		this.fetchNewCode = this.fetchNewCode.bind(this);
		if (props.classInfo) {
			this.resetEditClassData(props);
		} else {
			this.resetCreateClassData();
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

	private projectIconValueTemplate = (option: any) => {
		if (!option) return <span className="icon-text">{SiteStore.translate("SELECT_PROJECT_TYPE")}</span>;

		const iconPath = `/res/icons/classProjectTypes/${option.icon}.png`;

		return (
			<div className="icon-container icon-height">
				<img
					src={iconPath}
					className="icon-image"
					onError={(e: any) => e.target.src = "/res/icons/classProjectTypes/default.png"}
				/>
				<div className="icon-text">{option.label}</div>
			</div>
		);
	};

	private projectIconItemTemplate = (option: any) => {
		const iconPath = `/res/icons/classProjectTypes/${option.icon}.png`;

		return (
			<div className="icon-container">
				<img
					src={iconPath}
					className="icon-image"
					onError={(e: any) => e.target.style.display = 'none'}
				/>
				<div className="icon-text">{option.label}</div>
			</div>
		);
	};

	public render(props) {
		// set project types for dropdown
		let projectTypes = props.projectTypes;
		const formattedProjectTypes = projectTypes.map((project) => ({
			label: project.project_name,
			value: project.project_id,
			icon: project.project_icon_name ?? 'default'
		}));

		return (
			<div>
				<Toast ref={el => this.toast = el} />
				<TopBar selectedMenuItem={SiteModel.pageNames.createClass} backOnly={true} />
				<div className="main-area">
					<div className="create-class-container">
						<div className="class-header">
							<h2 className="font-black">{SiteStore.translate(props.classInfo ? "EDIT_CLASS" : "CREATE_NEW_CLASS")}</h2>
						</div>
						<hr className="separator-horizontal" />

						<div className="class-fields">
							<div className="fields">
								<label>{SiteStore.translate("CLASS_NAME")}:<span className="required-star">*</span></label>
								<InputText id="className" value={this.state.className} className="input-field-license"
									placeholder={SiteStore.translate("ENTER_CLASS_NAME")} onChange={(e) => this.updateClassData({ className: (e.target as HTMLInputElement).value })} />
							</div>

							<div className="fields">
								<label>{SiteStore.translate("PROJECT_TYPE")}:<span className="required-star">*</span></label>
								<Dropdown
									id="projectTypes"
									value={this.state.projectId}
									onChange={(e) => {
										this.updateClassData({ projectId: e.value });
									}}
									options={formattedProjectTypes}
									itemTemplate={this.projectIconItemTemplate}
									valueTemplate={(option) => {
										if (!option) return <span>{SiteStore.translate("SELECT_PROJECT_TYPE")}</span>;
										return this.projectIconValueTemplate(option);
									}}
									placeholder={SiteStore.translate(formattedProjectTypes.length != 0 ? "SELECT_PROJECT_TYPE" : "NO_ACTIVE_LICENSES")}
									className="input-field-license"
									disabled={this.state.classId || formattedProjectTypes.length === 0}
								/>

							</div>

							<div className="fields">
								<label>{SiteStore.translate("AUTO_LOGOUT_TIME")}:<span className="required-star">*</span></label>
								<Dropdown id="classDuration" value={this.state.classDuration} onChange={(e) => this.updateClassData({ classDuration: e.target.value })} options={SiteModel.timeoutOptions}
									placeholder={SiteStore.translate("SELECT_AUTO_LOGOUT_TIME")} className="input-field-license" />
							</div>
							<div className="fields">
								<label>{SiteStore.translate("START_DATE")}:<span className="required-star">*</span></label>
								<Calendar
									id="startDate"
									value={this.state.startDate}
									onChange={(e) => {
										this.updateClassData({ startDate: e.value });
										this.updateClassData({ endDate: null });
									}}
									placeholder={SiteStore.translate("SELECT_START_DATE")}
									className="input-field-license"
								/>

							</div>

							<div className="fields">
								<label>{SiteStore.translate("END_DATE")}:<span className="required-star">*</span></label>
								<Calendar
									id="endDate"
									value={this.state.endDate}
									onChange={(e) => this.updateClassData({ endDate: e.value })}
									placeholder={SiteStore.translate("SELECT_END_DATE")}
									className="input-field-license"
									minDate={this.state.startDate}
									disabled={!this.state.startDate}
								/>
							</div>
						</div>

						<div className="class-code-display">
							<div className="class-code-display-heading">{SiteStore.translate("CLASS_CODE")}</div>
							<div className="class-code-display-button-box">
								<Button label='Fruits'
									className={`cancel-license-btn ${this.state.selectionType == 'Shapes' ? 'bg-almost-white' : ""}`}
									onClick={(e) => {
										e.preventDefault();
										this.updateClassData({ selectionType: "Shapes" })
									}}></Button>

								<Button label='Numbers'
									className={`cancel-license-btn ${this.state.selectionType == 'Numbers' ? 'bg-almost-white' : ""}`}
									onClick={(e) => {
										e.preventDefault();
										this.updateClassData({ selectionType: "Numbers" })
									}}></Button>
							</div>

							<div className="fruit-selected-boxes">
								{[...Array(5).keys()].map((index) => {
									return <div className="fruit-selected-box">
										{this.state.selectionType === "Shapes" ?
											<img width={50} src={this.shapes[this.state.classCode[index]]} />
											: this.state.classCode[index]}
									</div>
								})}
							</div>

							<div className="class-footer">
								<Button label={SiteStore.translate("CLEAR")} className="cancel-license-btn"
									onClick={() => this.updateClassData({ classCode: "" })}
								/>
								<Button label={SiteStore.translate("GENERATE_CODE")} className="createBtn" onClick={this.fetchNewCode} />
							</div>
						</div>

						<div className="fruit-boxes">
							{this.shapes.map((item, index) => (
								<div className="fruit-box" key={index} onClick={() => this.updateClassCode(index)}>
									<img width={60} src={item} />
								</div>
							))}
						</div>

						<hr className="separator-horizontal" />

						<div className="class-footer">
							<Button label={SiteStore.translate("RESET")} className="cancel-license-btn"
								onClick={(e) => {
									e.preventDefault();
									this.state.classId ? this.resetEditClassData(props) : this.resetCreateClassData();
								}}
							/>
							{
								this.state.classId ?
									<Button label={SiteStore.translate("SAVE_CLASS")} className="createBtn" onClick={this.handleUpdateClass} /> :
									<Button label={SiteStore.translate("CREATE_CLASS")} className="createBtn" onClick={this.handleCreateClass} />
							}
						</div>
					</div>
				</div>
			</div>
		);
	}

	private handleCreateClass = async () => {
		const response = await SiteStore.createClass(
			this.showToast,
			this.state.className,
			this.state.classCode,
			this.state.projectId,
			this.state.classDuration,
			this.formatDateForSQL(this.state.startDate),
			this.formatDateForSQL(this.state.endDate)
		);

		if (response) {
			setTimeout(() => {
				SiteModel.navigateTo(SiteModel.DefaultPagePaths.classes);
			}, 500);
		}
	};

	private handleUpdateClass = async () => {
		const response = await SiteStore.updateClass(
			this.showToast,
			this.state.classId,
			this.state.className,
			this.state.classCode,
			this.state.classDuration,
			this.formatDateForSQL(this.state.startDate), // Format before sending
			this.formatDateForSQL(this.state.endDate)    // Format before sending
		);

		if (response) {
			setTimeout(() => {
				SiteModel.navigateTo(SiteModel.DefaultPagePaths.classes);
			}, 500);
		}
	};

	// Update the class code state
	private updateClassCode = (num: number) => {
		this.setState(prevState => ({
			...prevState,
			classCode: this.state.classCode.length < 5 ? this.state.classCode + num : this.state.classCode
		}));
	}

	private formatDateForSQL = (date: Date | null): string => {
		if (!date) return "";
		const utcDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
		return utcDate.toISOString().slice(0, 19).replace('T', ' ');
	}

	// Update the class data state with the new changes
	private updateClassData = (change) => {
		this.setState((prevState) => ({
			...prevState,
			...change,
		}));
	};

	// reset the create class data state
	private resetCreateClassData = () => {
		this.setState({
			classCode: "",
			className: "",
			projectId: "",
			classDuration: 240,
			startDate: null,
			endDate: null,
			selectionType: "Shapes",
		});
	}

	// reset edit class data state
	private resetEditClassData = (props) => {
		this.setState({
			classId: props.classInfo.teacher_class_id,
			classCode: props.classInfo.class_code,
			className: props.classInfo.name,
			projectId: props.classInfo.project_id,
			classDuration: props.classInfo.login_timer,
			startDate: props.classInfo.start_date ? this.convertToLocalDate(props.classInfo.start_date) : null,
			endDate: props.classInfo.end_date ? this.convertToLocalDate(props.classInfo.end_date) : null,
			selectionType: "Shapes",
		});
	};

	private convertToLocalDate = (dateString: string): Date => {
		const date = new Date(dateString);
		const localOffset = date.getTimezoneOffset() * 60000;
		return new Date(date.getTime() - localOffset);
	};

	private fetchNewCode() {
		fetch('/api/user/class/code/new', {
			"headers": TokenHelper.getheader(),
		})
			.then(res => res.text())
			.then(
				(result) => {
					this.updateClassData({ classCode: JSON.parse(result) })
				}
			)
	}
}

export default CreateClass;
