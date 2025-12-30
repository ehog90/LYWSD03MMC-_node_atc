# Changelog

All notable changes to this project will be documented in this file.

## [1.0.0] - 2025-12-30

### Added
- Initial release
- BLE scanner for LYWSD03MMC sensors with ATC firmware
- Parse ATC advertisement format (temperature, humidity, battery, etc.)
- Real-time monitoring with automatic updates
- MAC address filtering to monitor specific sensors
- Example script showing programmatic usage
- Setup script for Linux systems
- Comprehensive README with documentation
- TypeScript support with full type definitions

### Features
- Temperature reading in Celsius
- Relative humidity percentage
- Battery level and voltage monitoring
- RSSI signal strength
- Frame counter tracking
- Graceful shutdown with summary statistics
- No pairing required (passive scanning)
