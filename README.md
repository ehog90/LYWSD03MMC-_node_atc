# LYWSD03MMC ATC Sensor Reader

A Node.js TypeScript project to read temperature, humidity, battery level, and other data from **Xiaomi LYWSD03MMC** Bluetooth sensors running the **ATC custom firmware**.

## Features

- 📡 Reads BLE advertisements from LYWSD03MMC sensors with ATC firmware
- 🌡️ Displays temperature (°C)
- 💧 Displays humidity (%)
- 🔋 Shows battery level (%) and voltage (mV)
- 📶 Reports signal strength (RSSI)
- 🔄 Real-time monitoring with automatic updates
- 🎯 Optional MAC address filtering to monitor specific sensors

## Prerequisites

### System Requirements

- **Node.js** 16.x or higher
- **Bluetooth adapter** with BLE support
- **Linux** system (tested on Ubuntu/Debian)

### System Dependencies

On Linux, you need to install Bluetooth libraries:

```bash
# Ubuntu/Debian
sudo apt-get install bluetooth bluez libbluetooth-dev libudev-dev

# Fedora/RHEL
sudo dnf install bluez bluez-libs-devel systemd-devel
```

### Permissions

You may need to run the application with sudo, or grant capabilities to Node.js:

```bash
# Option 1: Run with sudo (easier but less secure)
sudo npm start

# Option 2: Grant capabilities to Node.js (recommended)
sudo setcap cap_net_raw+eip $(eval readlink -f `which node`)
```

## Installation

1. Clone or navigate to this repository
2. Install dependencies:

```bash
npm install
```

## Usage

### Build the project

```bash
npm run build
```

### Run the scanner

```bash
# Run the compiled version
npm start

# Or run directly with ts-node (development)
npm run dev
```

### Monitor a specific sensor

You can filter for a specific sensor by setting the `SENSOR_MAC` environment variable:

```bash
SENSOR_MAC="A4:C1:38:XX:XX:XX" npm start
```

Replace `A4:C1:38:XX:XX:XX` with your sensor's MAC address.

### Stop scanning

Press `Ctrl+C` to stop scanning. The application will display a summary of all discovered sensors before exiting.

## ATC Firmware

This project is designed to work with LYWSD03MMC sensors running the **ATC custom firmware** by [@atc1441](https://github.com/atc1441/ATC_MiThermometer).

### ATC Firmware Features

- Broadcasts sensor data via BLE advertisements (no pairing required)
- Low power consumption
- Includes temperature, humidity, battery level, and more
- Custom advertising format optimized for continuous monitoring

### Flashing ATC Firmware

You can flash the ATC firmware to your LYWSD03MMC sensor using a web browser:

1. Visit: https://atc1441.github.io/TelinkFlasher.html
2. Follow the instructions to connect and flash your sensor
3. Use the "ATC" advertising format (not "Mi Like" format)

## Output Example

```
LYWSD03MMC ATC Sensor Reader
============================

Started scanning for ATC sensors...

┌─────────────────────────────────────────────
│ Sensor: A4:C1:38:12:34:56
│ Temperature: 22.3°C
│ Humidity: 45%
│ Battery: 87% (2856mV)
│ Signal: -65 dBm
│ Frame: 142
│ Time: 12/30/2025, 10:23:45 AM
└─────────────────────────────────────────────
```

## Project Structure

```
.
├── src/
│   ├── index.ts          # Main application entry point
│   ├── sensor-reader.ts  # BLE scanner and sensor discovery
│   └── atc-parser.ts     # ATC firmware data parser
├── dist/                 # Compiled JavaScript output
├── package.json
├── tsconfig.json
└── README.md
```

## API

### ATCSensorReader

Main class for scanning and reading sensor data.

```typescript
import { ATCSensorReader } from './sensor-reader';

const reader = new ATCSensorReader();

// Start scanning
await reader.startScanning((data) => {
  console.log(`Temperature: ${data.temperature}°C`);
  console.log(`Humidity: ${data.humidity}%`);
});

// Stop scanning
reader.stopScanning();

// Get all discovered sensors
const sensors = reader.getDiscoveredSensors();
```

### SensorData Interface

```typescript
interface SensorData {
  mac: string;              // MAC address
  temperature: number;      // Temperature in °C
  humidity: number;         // Humidity in %
  battery: number;          // Battery level in %
  batteryVoltage: number;   // Battery voltage in mV
  frameCounter: number;     // Frame packet counter
  timestamp: Date;          // When data was received
  rssi: number;             // Signal strength
}
```

## Troubleshooting

### "Cannot find Bluetooth adapter"

- Make sure Bluetooth is enabled: `sudo systemctl start bluetooth`
- Check if adapter is detected: `hciconfig`

### "Operation not permitted"

- You need to run with sudo or grant capabilities to Node.js (see Permissions section above)

### No sensors detected

- Make sure your sensor has ATC firmware installed (not stock firmware)
- Check if the sensor is broadcasting: use a BLE scanner app on your phone
- Move closer to the sensor (within ~10 meters)
- Check battery level of the sensor

### Permission errors during npm install

- May need to install build tools: `sudo apt-get install build-essential`

## License

MIT

## Credits

- ATC Firmware by [@atc1441](https://github.com/atc1441)
- Uses [@abandonware/noble](https://github.com/abandonware/noble) for BLE communication
