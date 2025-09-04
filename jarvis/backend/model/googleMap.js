const axios = require('axios');
const env = require('../util/env')
const { log } = require('../util/logger');
const { logEnum } = require('../util/constants');

const GOOGLE_API_KEY = env.GOOGLE_MAP_API;

class GoogleService {
    constructor() {
        this.geocodeBaseUrl = 'https://maps.googleapis.com/maps/api/geocode/json';
        this.timezoneBaseUrl = 'https://maps.googleapis.com/maps/api/timezone/json';
    }

    async getCoordinates(address) {
        try {
            const response = await axios.get(this.geocodeBaseUrl, {
                params: {
                    address: address,
                    key: GOOGLE_API_KEY
                }
            });

            if (response.status !== 200 || response.data.status !== 'OK') {
                log(logEnum.error, `Error fetching geocode data: ${response.data.status}`);
                throw new Error('Invalid address provided');
            }

            const location = response.data.results[0].geometry.location;
            log(logEnum.info, `Coordinates for address (${address}): lat=${location.lat}, lng=${location.lng}`);
            return location;
        } catch (error) {
            log(logEnum.error, `Error fetching coordinates for address (${address}): ${error.message}`);
            throw error;
        }
    }

    async getTimezone(lat, lng) {
        try {
            const response = await axios.get(this.timezoneBaseUrl, {
                params: {
                    location: `${lat},${lng}`,
                    timestamp: Math.floor(Date.now() / 1000),
                    key: GOOGLE_API_KEY
                }
            });

            if (response.status !== 200 || response.data.status !== 'OK') {
                log(logEnum.error, `Error fetching timezone data: ${response.data.status}`);
                throw new Error('Unable to determine timezone for the given coordinates');
            }

            const { rawOffset, dstOffset } = response.data;
            const totalOffsetSeconds = rawOffset + dstOffset;
            const hours = Math.floor(totalOffsetSeconds / 3600);
            const minutes = Math.abs(Math.floor((totalOffsetSeconds % 3600) / 60));
            const offsetSign = hours >= 0 ? '+' : '-';
            const formattedOffset = `${offsetSign}${String(Math.abs(hours)).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;

            log(logEnum.info, `Timezone offset for coordinates (lat=${lat}, lng=${lng}): ${formattedOffset}`);
            return formattedOffset;
        } catch (error) {
            log(logEnum.error, `Error fetching timezone for coordinates (lat=${lat}, lng=${lng}): ${error.message}`);
            throw error;
        }
    }
}

module.exports = new GoogleService();
