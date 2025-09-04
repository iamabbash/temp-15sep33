const config = require('./boxConfig.json');
const BoxSDK = require('box-node-sdk');

class Box {
    constructor() {
        // Initialize the SDK with the preconfigured instance
        this.sdk = BoxSDK.getPreconfiguredInstance(config);
        this.client = this.sdk.getAppAuthClient('enterprise');
    }

    // Get folder data using folder Id
    getBoxDataById = async (id) => {
        const result = await this.client.folders.getItems(id, {
            usemarker: 'false',
            fields: 'name,shared_link,created_at,description,size',
            offset: 0,
            // limit: 25
        });
        return result;
    }

    // Get file embed link to display usin iframe
    getEmbedLink = async (id) => {
        const embedLink = await this.client.files.getEmbedLink(id);
        return embedLink;
    }

    // get download file url
    getDownloadFileLink = async (folderId) => {
        const downloadURL = await this.client.files.getDownloadURL(folderId);
        return downloadURL;
    }

    // get download folder zip url
    getDownloadFolderLink = async (folderId, name) => {
        const items = [
            {
                type: 'folder',
                id: folderId
            }
        ];
        const zip = await this.client.files.createZip(name, items);

        return zip.download_url;
    }

    getFile = async(folderId, fileName) => {
        const items = await this.client.folders.getItems(folderId, { fields: 'name,type,id' });
        const file = items.entries.find(item => item.type === 'file' && item.name == fileName);
        if( file ) {
            console.log("FOUND FILE", file);
            const stream = await this.client.files.getReadStream(file.id);
            if( stream ) {
                let fileContents = '';
                for await (const chunk of stream) {
                    fileContents += chunk;
                }
               return fileContents;
            }
        }
        else {
            console.log("NOT FOUND");
        }
        return null;
    }
}

module.exports = new Box();