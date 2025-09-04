// mongodb.js
/*
	"workspace" collection
	{
		user_id: '1653f5bb-25ad-11ea-97e2-0242ac120003',
		settings: {
			sounds: off,
			tutorial: on
		},
		sketches: [
			123,
			456,
			789
		]
	}
	"sketch" collection
	{
		_id
		user_id: '1653f5bb-25ad-11ea-97e2-0242ac120003',
		sharedWith: [],
		name: "My Project 1",
		creation_date: <>,
		modified_date: <>,
		program: "<xml></xml>"
	}
*/


const { log } = require('../util/logger.js');
const MongoClient = require('mongodb').MongoClient;
const ObjectID = require('mongodb').ObjectID
const fs = require('fs');
const env = require('util/env.js');
const { logEnum } = require('../util/constants.js');

const mongoSettings = {
	localDev: env.DEVELOP_FLAG,
	url : env.MONGO_URL
};

class MongoDatabase
{
	clientPromise() 
	{
		return new Promise((resolve, reject) => {
			if (this.client) {
				resolve(this.client);
				return;
			}

			this.clientPromiseWaiting = this.clientPromiseWaiting || [];
			this.clientPromiseWaiting.push(resolve);
		});
	}

	constructor(settings) 
	{
		this.DATABASE_NAME = "workspace";
		this.client = null;
		this.db = null;
		this.settings = settings;
		this.MAX_TRIES = 3;
	}

	getMongoURI(settings) {
		// Check if we should use TLS options
		if (process.env.IS_MONGO_LOCAL === 'TRUE') {
			// No TLS options for non-secure connections (Local)
			this.options = {};
		} else {
			this.options = {
				tls: true,
				tlsCAFile: "/cert/global-bundle.pem"
			};
		}

		if (settings['url']) {
			return settings['url'];
		}
		return "mongodb://mongodb/";
	}

	startup(cb)
	{
		const URI = this.getMongoURI(this.settings);
		this.attemptStartup(URI, cb, 1, 30000);
	}

	async attemptStartup(URI, cb, tries, delay) {
		try {
			log(logEnum.info, `Attempting MongoDB connection (attempt ${tries})`);
			this.client = await MongoClient.connect(URI, this.options);
			this.db = this.client.db(this.DATABASE_NAME);

			log(logEnum.info, 'MongoDB client connect success');
			// Fulfill any waiting promises
			if (this.clientPromiseWaiting) {
				for (let clientPromiseWaiting of this.clientPromiseWaiting) {
					clientPromiseWaiting(this.client);
				}
			}
			// Fire callback
			cb(null, true);
		} catch (err) {
			log(logEnum.error, `MongoDB client connect error: ${err.message}`);
			if (tries < this.MAX_TRIES) {
				log(logEnum.info, `Retrying MongoDB connection in ${delay}ms...`);
				setTimeout(() => this.attemptStartup(URI, cb, tries + 1, delay), delay);
			} else {
				cb(err, false);
			}
		}
	}

	close() 
	{
		if (this.db) {
			this.db.close();
		}
	}

	// ****************************************************

	healthCheck(ret)
	{
		this.db.listCollections({}, {nameOnly: true}).toArray((err, result) => 
		{
			if (err) {
				log(logEnum.error, "mongodb health check err "+ err);
				ret(false);
				return;
			}
			else { 
				// collections should exist in the db
				let success = (result.length > 0);
				ret(success);
				return;
			}
		});
	}

	// create specific workspace record if user_id not exist
	createWorkspaceDocument(entry, ret) {
		const workspaceCollection = this.db.collection('workspace');
		// for checking existing record
		const filter = { user_id: entry.user_id };

		// insert only if a new document is created, will not update existing document
		const update = { $setOnInsert: entry };

		// create new document if not exist
		const options = { upsert: true, returnOriginal: false };

		// create new document, if not exist. Will not update existing document
		workspaceCollection.updateOne(filter, update, options, (err, result) => {
			if (err) {
				log(logEnum.error, "mongodb createWorkspaceDocument err: " + err);
				return ret(false);
			}
			return ret(result);
		});
	}

	// update specific workspace record
	updateWorkspaceDocument(user_id, documentUpdates, ret)
	{
		const workspaceCollection = this.db.collection('workspace');
		workspaceCollection.updateOne({'user_id': user_id}, {$set: documentUpdates}, (err, result) =>
		{
			if (err) {
				log(logEnum.error, "mongodb updateWorkspaceDocument err: "+ err);
				return ret(false);
			}
			return ret(result);
		});
	}

	addSketchToWorkspace(user_id, sketch_id, ret)
	{
		const workspaceCollection = this.db.collection('workspace');
		workspaceCollection.updateOne({'user_id': user_id}, {$push: {sketch_ids: sketch_id}}, (err, result) =>
		{
			if (err) {
				log(logEnum.error, "mongodb updateWorkspaceDocument err: "+ err);
				return ret(false);
			}
			return ret(result);
		});
	}

	moveSketchToWorkspaceTrashcan(user_id, sketch_id, ret) {
		const workspaceCollection = this.db.collection('workspace');
		const sketchesCollection = this.db.collection('sketches');

		let sketch_object_id = ObjectID(sketch_id);

		// add the sketch to the trashcan
		workspaceCollection.updateOne({ 'user_id': user_id }, { $push: { trashchan_ids: sketch_object_id } }, (err, result) => {
			if (err) {
				log(logEnum.error, "mongodb pushing sketch to trashchan_ids err: " + err);
				return ret(false);
			}

			// remove the sketch from the sketch list
			workspaceCollection.updateOne({ 'user_id': user_id }, { $pull: { sketch_ids: sketch_object_id } }, (err, result) => {
				if (err) {
					log(logEnum.error, "mongodb pulling sketch from sketch_ids err: " + err);
					return ret(false);
				}

				// update sketch modified_date in sketches
				sketchesCollection.updateOne({ '_id': sketch_object_id }, { $set: { modified_date: new Date().getTime() } }, (err, result) => {
					if (err) {
						log(logEnum.error, "mongodb update modified_date in sketches err: " + err);
						return ret(false);
					}
					return ret(true);
				});
			});
		});
	}

	restoreSketchFromTrashcan(user_id, sketch_id, ret) {
		const workspaceCollection = this.db.collection('workspace');
		const sketchesCollection = this.db.collection('sketches');

		let sketch_object_id = ObjectID(sketch_id);

		// add the sketch to the workspace
		workspaceCollection.updateOne({ 'user_id': user_id }, { $push: { sketch_ids: sketch_object_id } }, (err, result) => {
			if (err) {
				log(logEnum.error, "mongodb pushing sketch to sketch_ids err: " + err);
				return ret(false);
			}

			// remove the sketch from the trashcan
			workspaceCollection.updateOne({ 'user_id': user_id }, { $pull: { trashchan_ids: sketch_object_id } }, (err, result) => {
				if (err) {
					log(logEnum.error, "mongodb pulling sketch from trashchan_ids err: " + err);
					return ret(false);
				}

				// update sketch modified_date in sketches
				sketchesCollection.updateOne({ '_id': sketch_object_id }, { $set: { modified_date: new Date().getTime() } }, (err, result) => {
					if (err) {
						log(logEnum.error, "mongodb update modified_date in sketches err: " + err);
						return ret(false);
					}
					return ret(true);
				});
			})
		});
	}

	// get specific workspace record
	getWorkspaceDocument(user_id, ret)
	{
		const workspaceCollection = this.db.collection('workspace');
		workspaceCollection.findOne({'user_id': user_id}, {}, (err, doc) =>
		{
			if (err || !doc) {
				log(logEnum.error, "getWorkspaceDocument mongodb err: "+ err);
				return ret(null);
			} else {
				log(logEnum.info, "mongodb getWorkspaceDocument: " + JSON.stringify(doc));
				return ret(doc);
			}
		})
	}

	// create specific sketch record
	createSketchDocument(entry, ret)
	{
		const sketchesCollection = this.db.collection('sketches');
		sketchesCollection.insertOne(entry, (err, result) => 
		{
			if (err) {
				log(logEnum.error, "mongodb createSketchDocument err: " + err);
				return ret(false);
			}
			return ret(result);
		});
	}

	// update specific sketch record
	updateSketchDocument(sketch_id, documentUpdates, ret)
	{
		const sketchesCollection = this.db.collection('sketches');
		sketchesCollection.updateOne({'_id': ObjectID(sketch_id)}, {$set: documentUpdates}, (err, result) =>
		{
			if (err) {
				log(logEnum.error, "mongodb updateSketchDocument err: "+ err);
				return ret(false);
			}
			return ret(result);
		});
	}

	// get specific sketch record
	getSketchDocument(sketch_id, ret)
	{
		const sketchesCollection = this.db.collection('sketches');
		sketchesCollection.findOne({'_id': ObjectID(sketch_id)}, {}, (err, doc) => {
			if (err || !doc) {
				log(logEnum.error, "getSketch mongodb err: "+ err);
				return ret(null);
			} else {
				log(logEnum.info, "getSketch mongodb: " + JSON.stringify(doc));
				return ret(doc);
			}
		});
	}

	// return meta data for a list of sketches
	getDetailsOfSketches(sketch_ids, ret)
	{
		const sketchesCollection = this.db.collection('sketches');

		sketchesCollection.find(
			{_id: {$in: sketch_ids}},
			{projection: {content: 0}}
		).toArray((err, docs) => 
		{
			if (err || !docs) {
				log(logEnum.error, "getSketches mongodb err: "+ err);
				return ret(null);
			} else {
				log(logEnum.info, "getSketches mongodb: " + JSON.stringify(docs));
				return ret(docs);
			}
		});
	}

	// return data for filtered sketches
	getSketches(query_name, query_user_id, query_creation_date_begin, query_creation_date_end, query_modified_date_begin, query_modified_date_end, sort_by, sort_order, ret)
	{
		const sketchesCollection = this.db.collection('sketches');

		let search = {};
		if (query_name) {
			search.name = new RegExp(query_name, "i")
		}
		if (query_user_id) {
			search.user_id = new RegExp(query_user_id, "i")
		}
		if (query_creation_date_begin) {
			search.creation_date.$gte = new Date(query_creation_date_begin)
		}
		if (query_creation_date_end) {
			search.creation_date.$lte = new Date(query_creation_date_end)
		}
		if (query_modified_date_begin) {
			search.modified_date.$gte = new Date(query_modified_date_begin)
		}
		if (query_modified_date_end) {
			search.modified_date.$lte = new Date(query_modified_date_end)
		}

		sketchesCollection.find(search).sort({sort_by: sort_order === 'ASC' ? 1 : -1}).toArray((err, docs) => 
		{
			if (err || !docs) {
				log(logEnum.error, "getSketches mongodb err: "+ err);
				return ret(null);
			} else {
				log(logEnum.info, "getSketches mongodb: " + JSON.stringify(docs));
				return ret(docs);
			}
		});
	}

	// return data for filtered sketches
	deleteSketch(sketch_id, ret)
	{
		const sketchesCollection = this.db.collection('sketches');

		sketchesCollection.deleteOne({'_id': ObjectID(sketch_id)}, (err, doc) => {
			if (err || !doc || doc.deletedCount === 0) {
				log(logEnum.error, "deleteSketch mongodb err:"+ err);
				return ret(false);
			} else {
				log(logEnum.info, "mongodb createSketchDocument: " + "working");
				return ret(true);
			}
		});
	}

	// delete all documents using userIds
	deleteDataByUserIds = async (userIds) => {
		try {
			const sketchesCollection = this.db.collection('sketches');
			const workspaceCollection = this.db.collection("workspace");

			const result1 = await sketchesCollection.deleteMany({
				user_id: { $in: userIds },
			});

			const result2 = await workspaceCollection.deleteMany({
				user_id: { $in: userIds },
			});

			return {
				success: true,
				deletedFromSketches: result1.deletedCount,
				deletedFromWorkspace: result2.deletedCount,
			};
		} catch (err) {
			log(logEnum.error, `delete mongo error for users: ${err}`);
			return { success: false, error: err };
		}
	}

	async countSketchesByUserId(userId) {
		try {
			const sketchesCollection = this.db.collection('sketches');
			const count = await sketchesCollection.countDocuments({ 'user_id': userId });
			log(logEnum.info, `countSketch mongodb: ${count}`);
			return count;
		} catch (err) {
			log(logEnum.error, `countSketch mongodb err: ${err}`);
			return null;
		}
	}
};

module.exports = new MongoDatabase(mongoSettings);
