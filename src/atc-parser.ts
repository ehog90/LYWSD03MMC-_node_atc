/**
 * Interface representing the sensor data from LYWSD03MMC with ATC firmware
 */
export interface SensorData {
    /** MAC address of the sensor */
    mac: string;
    /** Temperature in Celsius */
    temperature: number;
    /** Relative humidity in percentage (0-100) */
    humidity: number;
    /** Battery level in percentage (0-100) */
    battery: number;
    /** Battery voltage in millivolts */
    batteryVoltage: number;
    /** Frame packet counter */
    frameCounter: number;
    /** Timestamp when data was received */
    timestamp: Date;
    /** RSSI signal strength */
    rssi: number;
}

/**
 * Parse ATC firmware advertisement data
 * ATC format (13 bytes):
 * - Byte 0-5: MAC address
 * - Byte 6-7: Temperature (int16, 0.1°C)
 * - Byte 8: Humidity (uint8, 1%)
 * - Byte 9: Battery (uint8, 1%)
 * - Byte 10-11: Battery voltage (uint16, mV)
 * - Byte 12: Frame counter
 */
export function parseATCData(serviceData: Buffer, mac: string, rssi: number): SensorData | null {
    if (serviceData.length !== 13) {
        return null;
    }

    try {
        // Parse MAC address (bytes 0-5)
        const macBytes = serviceData.slice(0, 6);
        const parsedMac = Array.from(macBytes)
            .map(byte => byte.toString(16).padStart(2, '0').toUpperCase())
            .join(':');

        // Parse temperature (bytes 6-7, signed int16, little-endian, 0.1°C resolution)
        const tempRaw = serviceData.readInt16BE(6);
        const temperature = tempRaw / 10;

        // Parse humidity (byte 8, uint8, 1% resolution)
        const humidity = serviceData.readUInt8(8);

        // Parse battery (byte 9, uint8, 1% resolution)
        const battery = serviceData.readUInt8(9);

        // Parse battery voltage (bytes 10-11, uint16, little-endian, mV)
        const batteryVoltage = serviceData.readUInt16BE(10);

        // Parse frame counter (byte 12)
        const frameCounter = serviceData.readUInt8(12);

        return {
            mac: parsedMac,
            temperature,
            humidity,
            battery,
            batteryVoltage,
            frameCounter,
            timestamp: new Date(),
            rssi,
        };
    } catch (error) {
        console.error('Error parsing ATC data:', error);
        return null;
    }
}
