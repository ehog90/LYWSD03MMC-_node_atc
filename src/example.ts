import { ATCSensorReader, SensorData } from './sensor-reader';

/**
 * Example: Monitor a specific sensor and log to file
 * This example shows how to use the library programmatically
 */
async function monitorSensor() {
    const reader = new ATCSensorReader();

    // Store readings for analysis
    const readings: SensorData[] = [];

    // Optional: filter for specific sensor
    const targetMac = process.env.SENSOR_MAC;

    await reader.startScanning((data: SensorData) => {
        readings.push(data);

        console.log(`[${data.timestamp.toISOString()}] ${data.mac}:`);
        console.log(`  Temp: ${data.temperature.toFixed(1)}°C, Humidity: ${data.humidity}%, Battery: ${data.battery}%`);

        // Example: Alert if temperature is too high
        if (data.temperature > 30) {
            console.log(`  ⚠️  WARNING: Temperature is high!`);
        }

        // Example: Alert if battery is low
        if (data.battery < 20) {
            console.log(`  🔋 WARNING: Battery is low!`);
        }
    }, targetMac);

    // Stop after 30 seconds for demo purposes
    setTimeout(() => {
        reader.stopScanning();

        console.log('\n=== Statistics ===');
        console.log(`Total readings: ${readings.length}`);

        if (readings.length > 0) {
            const avgTemp = readings.reduce((sum, r) => sum + r.temperature, 0) / readings.length;
            const avgHumidity = readings.reduce((sum, r) => sum + r.humidity, 0) / readings.length;

            console.log(`Average temperature: ${avgTemp.toFixed(1)}°C`);
            console.log(`Average humidity: ${avgHumidity.toFixed(1)}%`);
        }

        process.exit(0);
    }, 30000);
}

monitorSensor().catch(console.error);
