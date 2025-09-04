// workspace.js
/*
	"workspace" collection
	{
		user_id: '1653f5bb-25ad-11ea-97e2-0242ac120003',
		settings: {
			sounds: off,
			tutorial: on
		},
		sketch_ids: [
			123,
			456,
			789
		]
	}
*/
const { log } = require('../util/logger.js');
const mongodb = require('../model/mongodb.js');
const JSZip = require('node-zip');
const { logEnum } = require('../util/constants.js');


class Workspace {
	static defaultData(user_id) {
		return {
			"user_id": user_id,
			"settings": {
				"sounds": true,
				"tutorial": true
			},
			"sketch_ids": [],
			"trashchan_ids": []
		};
	}

	static defaultSketchData(user_id) {
		return {
			"user_id": user_id,
			"shared_with": [],
			"name": (Math.random()+1).toString(36).substring(2),
			"creation_date": Date.now(),
			"modified_date": Date.now(),
			"readOnly": false,
			"program": "",
			"language": "tinkrblocks"
		}
	}

	createEmptyWorkspace(callback) {
		let data = Workspace.defaultData(this.user_id);

		// background task
		mongodb.createWorkspaceDocument(data, (success) => {
			if (!success) {
				log(logEnum.error, "failed to create workspace for user "+ this.user_id);
				callback("failed to create workspace for user", null);
			} else {
				callback(null, success);
			}
		})

		return data;
	}

	constructor(user_id) {
		this.user_id = user_id;
	}

	getSketch(sketchId, callback) {
		mongodb.getSketchDocument(sketchId, (result) => {
			if (!result) {
				return callback("no sketch with id", null);
			}
			if (result.user_id !== this.user_id) {
				return callback("no permission for sketch", null);
			}
			return callback(null, result);
		});
	}

	// Counts the number of sketches for the given user ID.
	async countSketchesByUserId() {
		try {
			const sketchCount = await mongodb.countSketchesByUserId(this.user_id);

			if (sketchCount) {
				log(logEnum.info, `Found ${sketchCount} sketches for user ID ${this.user_id}`);
				return sketchCount;
			} else {
				log(logEnum.error, `No sketches found for user ID: ${this.user_id}`);
				return null;
			}
		} catch (error) {
			log(logEnum.error, `countSketchesByUserId MongoDB error: ${error}`);
			return null;
		}
	}

	// create sketch
	createSketch(name, program, project_type, language, callback) {
		// set sketch data
		let sketchData = Workspace.defaultSketchData(this.user_id);
		if (name) {
			sketchData.name = name;
		}
		if (program) {
			sketchData.program = program;
		}
		if (project_type) {
			sketchData.project_type = project_type;
		}
		if (language) {
			sketchData.language = language;
		}

		// create sketch in sketches db
		mongodb.createSketchDocument(sketchData, (result) => {
			if (!result) {
				return callback("Unable to create sketch in user's workspace", null);
			}
			let sketch = result.ops[0];

			// check if workspace is available, create if not
			this.getWorkspace((err, result) => {
				if (result) {
					// add sketch into workspace
					mongodb.addSketchToWorkspace(this.user_id, sketch._id, (workspace) => {
						if (!workspace) {
							return callback("Unable to add sketch to user's workspace", null);
						}
						return callback(null, sketch);
					});
				} else {
					return callback("Unable to create user's workspace", null);
				}
			}, true);
		});
	}

	updateSketch(sketchId, data, callback) {
		mongodb.updateSketchDocument(sketchId, data, (result) => {
			if (!result) {
				return callback("Unable to update sketch", null)
			}
			return callback(null, result)
		})
	}

	setAttributes(sketchId, readOnly, callback)
	{
		mongodb.getSketchDocument(sketchId, (result) => {
			if (!result) {
				return callback("no sketch with id", null);
			}
			if (result.user_id !== this.user_id) {
				return callback("no permission for sketch", null);
			}
			result.readOnly = readOnly;
			this.updateSketch(sketchId, result, (err, result) => {
				return callback(err, result);
			});
		});
	}

	duplicateSketch(sketchId, name, callback)
	{
		mongodb.getSketchDocument(sketchId, (result) => {
			if (!result) {
				return callback("no sketch with id", null);
			}
			if (result.user_id !== this.user_id) {
				return callback("no permission for sketch", null);
			}
			this.createSketch(name, result.program, result.project_type, (err, result) => {
				return callback(err, result);
			});
		});
	}

	renameSketch(sketchId, name, callback)
	{
		mongodb.updateSketchDocument(sketchId, {name: name}, (result) => {
			if (!result) {
				return callback("Unable to rename sketch", null);
			}
			return callback(null, result);
		});

		// mongodb.renameSketchDocument(sketchId, name, (result) => {
		// 	if (!result) {
		// 		return callback("Unable to rename sketch", null);
		// 	}
		// 	return callback(null, result);
		// })
	}

	// passing userId & sketchId to delete sketch, supports impersonating user
	trashSketch(userId, sketchId, callback) {
		mongodb.moveSketchToWorkspaceTrashcan(userId, sketchId, (result) => {
			if (!result) {
				return callback("Unable to move sketch to trashcan", null);
			}
			return callback(null, result);
		})
	}

	// passing userId & sketchId to restore sketch, supports impersonating user
	restoreSketch(userId, sketchId, callback) {
		mongodb.restoreSketchFromTrashcan(userId, sketchId, (result) => {
			if (!result) {
				return callback("Unable to restore sketch from trashcan", null);
			}
			return callback(null, result);
		})
	}

	// Counts the number of sketches for the given user ID.
	deleteDataByUserIds = async (userIds) => {
		try {
			const result = await mongodb.deleteDataByUserIds(userIds);

			if (result.success) {
				log(
					logEnum.info,
					`Deleted ${result.deletedFromSketches} sketches and ${result.deletedFromWorkspace} workspaces for ${userIds.length} user IDs.`
				);
				return result;
			} else {
				log(logEnum.error, `Failed to delete data for user IDs: ${userIds.join(", ")}`);
				return null;
			}
		} catch (error) {
			log(logEnum.error, `Workspace deleteDataByUserIds error: ${error}`);
			return null;
		}
	};

	// workspace list
	getWorkspace(callback, canCreateWorkspace = false) {
		mongodb.getWorkspaceDocument(this.user_id, (result) => {
			if (!result) {
				log(logEnum.warn, `no workspace for user: ${this.user_id}, canCreateWorkspace: ${canCreateWorkspace}`);
				// if workspace is empty and call is from sketch list, create empty workspace
				if (canCreateWorkspace) {
					result = this.createEmptyWorkspace(callback);
				} else {
					return callback(null, []);
				}
			} else {
				return callback(null, result);
			}
		});
	}

	// get sketches list
	getSketchListing(callback) {
		this.getWorkspace((err, result) => {
			if (result) {
				let sketchList = result.sketch_ids || [];
				mongodb.getDetailsOfSketches(sketchList, (results) => {
					if (!results) {
						return callback("failed to get sketch details", null);
					}
					return callback(null, results);
				});
			} else {
				return callback(err, null);
			}
		}, true);
	}

	getTrashcanListing(callback) {
		this.getWorkspace((err, result) => {
			if (result) {
				let trashList = result.trashchan_ids || [];
				mongodb.getDetailsOfSketches(trashList, (results) => {
					if (!results) {
						return callback("failed to get sketch details", null);
					}
					return callback(null, results);
				});
			} else {
				return callback(err, null);
			}
		})
	}

	getArchiveBuffer(callback) {
		this.getSketchListing((err, sketches) => {
			if (sketches) {
				const folder = "tinkrcode";
				let zip = new JSZip();
				let filenameCounts = {};
				const filePrefix = "file_";

				// add a txt file with some details
				let date = new Date();
				zip.file(`${folder}/info.txt`, `Archive created on ${date.toLocaleString()}.\r\n`)



				// add each file to the zip
				sketches.forEach(sketch => {
					let fileName = sketch.name;
					let fileNameKey = filePrefix + fileName;
					let count = filenameCounts[fileNameKey] = (filenameCounts[fileNameKey] || 0) + 1;
					let filePath = folder + "/" + fileName + (count > 1 ? ` (${count})` : "") + ".xml";
					let fileContents = sketch.program;

					zip.file(filePath, fileContents);
				})


				// generate the data stream
				let data = zip.generate({base64: false, compression: 'DEFLATE'});

				// convert it to a buffer
				let buffer = Buffer.from(data, 'binary');

				callback(buffer);
			} else {
				log(logEnum.error, "error pulling sketches for archive "+ err);
				callback(null);
			}
		});
	}
}

module.exports = Workspace;
