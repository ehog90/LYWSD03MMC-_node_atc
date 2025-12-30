# Quick Start Guide

## Prerequisites Check

Before you begin, make sure you have:

1. ✅ A LYWSD03MMC sensor with **ATC firmware** installed
2. ✅ A computer with Bluetooth Low Energy (BLE) support
3. ✅ Linux operating system (Ubuntu/Debian recommended)
4. ✅ Node.js 16.x or higher installed

## 5-Minute Setup

### Step 1: Install System Dependencies

```bash
sudo apt-get update
sudo apt-get install bluetooth bluez libbluetooth-dev libudev-dev
```

### Step 2: Run Setup Script (Optional but Recommended)

```bash
./setup.sh
```

This will:
- Check all dependencies
- Start Bluetooth service
- Grant BLE permissions to Node.js

### Step 3: Install Node Dependencies

```bash
npm install
```

### Step 4: Build the Project

```bash
npm run build
```

### Step 5: Start Scanning!

```bash
# Development mode (with ts-node)
npm run dev

# Or production mode
npm start
```

## What You Should See

If everything works correctly, you'll see output like:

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

## Troubleshooting

### No sensors detected?

1. **Check your sensor has ATC firmware**
   - Stock firmware won't work with this project
   - Flash ATC firmware: https://atc1441.github.io/TelinkFlasher.html

2. **Check sensor battery**
   - Replace if low
   - Sensor should blink when you press the button

3. **Check Bluetooth**
   ```bash
   sudo systemctl status bluetooth
   hciconfig  # Should show hci0 or similar
   ```

4. **Check permissions**
   ```bash
   # Either grant capabilities (recommended)
   sudo setcap cap_net_raw+eip $(readlink -f $(which node))
   
   # Or run with sudo (less secure)
   sudo npm start
   ```

### Permission errors?

If you see "Operation not permitted" errors:

```bash
# Grant Node.js the ability to use BLE
sudo setcap cap_net_raw+eip $(readlink -f $(which node))
```

### Module not found errors?

```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

## Monitor Specific Sensor

If you want to monitor only one sensor:

```bash
SENSOR_MAC="A4:C1:38:XX:XX:XX" npm run dev
```

Replace with your sensor's actual MAC address.

## Stop the Scanner

Press `Ctrl+C` to stop scanning gracefully. You'll see a summary of all discovered sensors.

## Next Steps

- Check out `src/example.ts` for programmatic usage
- Read `README.md` for detailed documentation
- Modify the code to suit your needs (logging, alerts, etc.)

## Need Help?

Common issues and solutions are in the main README.md file.
