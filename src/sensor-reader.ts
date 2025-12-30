import noble from '@abandonware/noble';
import { parseATCData, SensorData } from './atc-parser';

// Re-export SensorData for convenience
export type { SensorData } from './atc-parser';

/**
 * LYWSD03MMC ATC Sensor Reader
 * Listens for BLE advertisements from LYWSD03MMC sensors with ATC firmware
 */
export class ATCSensorReader {
    private scanning: boolean = false;
    private discoveredSensors: Map<string, SensorData> = new Map();

    // ATC firmware service UUID (0x181A - Environmental Sensing Service)
    private readonly ATC_SERVICE_UUID = '181a';

    /**
     * Start scanning for ATC sensors
     * @param callback - Called when new sensor data is received
     * @param filterMac - Optional MAC address filter (only report this sensor)
     */
    public async startScanning(
        callback: (data: SensorData) => void,
        filterMac?: string
    ): Promise<void> {
        return new Promise((resolve, reject) => {
            noble.on('stateChange', (state) => {
                if (state === 'poweredOn') {
                    console.log('Bluetooth adapter is powered on');
                    this.scanning = true;
                    noble.startScanning([], true); // Allow duplicates to get fresh data
                    console.log('Started scanning for ATC sensors...');
                    resolve();
                } else {
                    console.log(`Bluetooth adapter state: ${state}`);
                    if (this.scanning) {
                        noble.stopScanning();
                        this.scanning = false;
                    }
                }
            });

            noble.on('discover', (peripheral) => {
                const advertisement = peripheral.advertisement;
                const serviceData = advertisement.serviceData;

                // Look for ATC service data (UUID 0x181A)
                for (const service of serviceData) {
                    if (service.uuid === this.ATC_SERVICE_UUID) {
                        const data = parseATCData(
                            service.data,
                            peripheral.address,
                            peripheral.rssi
                        );

                        if (data) {
                            // Apply MAC filter if specified
                            if (filterMac && data.mac.toLowerCase() !== filterMac.toLowerCase()) {
                                continue;
                            }

                            // Check if this is new data (different frame counter or first time)
                            const lastData = this.discoveredSensors.get(data.mac);
                            if (!lastData || lastData.frameCounter !== data.frameCounter) {
                                this.discoveredSensors.set(data.mac, data);
                                callback(data);
                            }
                        }
                    }
                }
            });

            noble.on('warning', (message: string) => {
                console.warn('Noble warning:', message);
            });

            // Handle state if already powered on
            if (noble._state === 'poweredOn') {
                this.scanning = true;
                noble.startScanning([], true);
                console.log('Started scanning for ATC sensors...');
                resolve();
            }
        });
    }

    /**
     * Stop scanning for sensors
     */
    public stopScanning(): void {
        if (this.scanning) {
            noble.stopScanning();
            this.scanning = false;
            console.log('Stopped scanning');
        }
    }

    /**
     * Get all discovered sensors
     */
    public getDiscoveredSensors(): SensorData[] {
        return Array.from(this.discoveredSensors.values());
    }

    /**
     * Get a specific sensor by MAC address
     */
    public getSensor(mac: string): SensorData | undefined {
        return this.discoveredSensors.get(mac.toUpperCase());
    }
}
