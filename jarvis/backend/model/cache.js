
const { log } = require('../util/logger.js');
const { logEnum } = require('../util/constants.js');

function createCache(sqldb) {
	class Cache {
		constructor(sqldb) {
			this.sqldb = sqldb;
			this.projectNames = [];
			this.projectByName = new Map();
			this.projectById = new Map();

			this.load();
		}

		load() {
			this.sqldb.healthCheck((result) => {
				if (!result) {
					log(logEnum.info, "WAITING FOR DATABASE");
					setTimeout(this.load.bind(this), 5000);
				} else {
					this.loadProjects();
				}
			});
		}

		loadProjects() {
			// async
			sqldb.listProjectTypes((projectTypes) => {
				if (projectTypes) {
					for (var i = 0; i < projectTypes.length; i++) {
						let projectName = projectTypes[i].project_name;
						let projectId = projectTypes[i].project_id;
						let projectToolbox = projectTypes[i].project_toolbox;

						let project = {
							'id': projectId,
							'toolbox': projectToolbox,
							'name': projectName
						};

						this.projectByName.set(projectName, project);
						this.projectById.set(projectId, project);
						this.projectNames.push(projectName);
					}
					log(logEnum.info, "Loaded project types");
				}
			});
		}

		getProjectNames() {
			return this.projectNames;
		}

		getProjectByName(name) {
			return this.projectByName.get(name);
		}

		getProjectById(id) {
			return this.projectById.get(id);
		}
	};

	return new Cache(sqldb);
}

module.exports = createCache;
