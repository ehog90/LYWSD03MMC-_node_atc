import { ATCSensorReader } from './sensor-reader';
import { SensorData } from './atc-parser';

/**
 * Format sensor data for display
 */
function formatSensorData(data: SensorData): string {
    return `
┌─────────────────────────────────────────────
│ Sensor: ${data.mac}
│ Temperature: ${data.temperature.toFixed(1)}°C
│ Humidity: ${data.humidity}%
│ Battery: ${data.battery}% (${data.batteryVoltage}mV)
│ Signal: ${data.rssi} dBm
│ Frame: ${data.frameCounter}
│ Time: ${data.timestamp.toLocaleString()}
└─────────────────────────────────────────────
  `.trim();
}

/**
 * Main application
 */
async function main() {
    console.log('LYWSD03MMC ATC Sensor Reader');
    console.log('============================\n');

    // Optional: Filter by specific MAC address
    // Set this to your sensor's MAC address if you want to monitor only one sensor
    const filterMac = process.env.SENSOR_MAC || undefined;

    if (filterMac) {
        console.log(`Filtering for sensor: ${filterMac}\n`);
    } else {
        console.log('Monitoring all ATC sensors\n');
    }

    const reader = new ATCSensorReader();

    // Handle graceful shutdown
    process.on('SIGINT', () => {
        console.log('\n\nShutting down...');
        reader.stopScanning();

        console.log('\nDiscovered sensors summary:');
        const sensors = reader.getDiscoveredSensors();
        if (sensors.length === 0) {
            console.log('No sensors discovered');
        } else {
            sensors.forEach(sensor => {
                console.log(formatSensorData(sensor));
            });
        }

        process.exit(0);
    });

    // Start scanning and display data
    try {
        await reader.startScanning((data: SensorData) => {
            console.log(formatSensorData(data));
            console.log(''); // Empty line for readability
        }, filterMac);
    } catch (error) {
        console.error('Error starting scanner:', error);
        process.exit(1);
    }
}

// Run the application
main().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
});
