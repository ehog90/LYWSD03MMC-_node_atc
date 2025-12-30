#!/bin/bash

# Setup script for LYWSD03MMC ATC Sensor Reader
# This script helps configure the system for BLE scanning

echo "LYWSD03MMC ATC Sensor Reader - Setup"
echo "====================================="
echo ""

# Check if running on Linux
if [[ "$OSTYPE" != "linux-gnu"* ]]; then
    echo "⚠️  This script is designed for Linux systems."
    echo "   For other systems, please refer to the README.md"
    exit 1
fi

# Check for required system packages
echo "Checking system dependencies..."
echo ""

MISSING_DEPS=()

if ! dpkg -l | grep -q bluez; then
    MISSING_DEPS+=("bluez")
fi

if ! dpkg -l | grep -q libbluetooth-dev; then
    MISSING_DEPS+=("libbluetooth-dev")
fi

if ! dpkg -l | grep -q libudev-dev; then
    MISSING_DEPS+=("libudev-dev")
fi

if [ ${#MISSING_DEPS[@]} -gt 0 ]; then
    echo "❌ Missing system dependencies: ${MISSING_DEPS[*]}"
    echo ""
    echo "To install them, run:"
    echo "  sudo apt-get install ${MISSING_DEPS[*]}"
    echo ""
    read -p "Would you like to install them now? (y/N) " -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        sudo apt-get update
        sudo apt-get install -y "${MISSING_DEPS[@]}"
    else
        echo "Please install the dependencies manually and run this script again."
        exit 1
    fi
else
    echo "✅ All system dependencies are installed"
fi

echo ""

# Check Bluetooth service
echo "Checking Bluetooth service..."
if systemctl is-active --quiet bluetooth; then
    echo "✅ Bluetooth service is running"
else
    echo "⚠️  Bluetooth service is not running"
    echo ""
    read -p "Would you like to start it now? (y/N) " -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        sudo systemctl start bluetooth
        sudo systemctl enable bluetooth
        echo "✅ Bluetooth service started"
    fi
fi

echo ""

# Check Node.js
echo "Checking Node.js installation..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    echo "✅ Node.js is installed: $NODE_VERSION"
else
    echo "❌ Node.js is not installed"
    echo "   Please install Node.js 16.x or higher from https://nodejs.org/"
    exit 1
fi

echo ""

# Grant BLE capabilities to Node.js
echo "Setting up BLE permissions..."
echo ""
echo "To scan for BLE devices without sudo, we need to grant capabilities to Node.js."
echo "This is more secure than running the entire application as root."
echo ""

NODE_PATH=$(readlink -f $(which node))
echo "Node.js path: $NODE_PATH"
echo ""

read -p "Would you like to grant BLE capabilities to Node.js? (y/N) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    sudo setcap cap_net_raw+eip "$NODE_PATH"
    echo "✅ BLE capabilities granted"
    echo ""
    echo "Note: If you upgrade Node.js, you'll need to run this command again:"
    echo "  sudo setcap cap_net_raw+eip \$(readlink -f \$(which node))"
else
    echo "⚠️  BLE capabilities not granted"
    echo "   You will need to run the application with sudo:"
    echo "   sudo npm start"
fi

echo ""
echo "====================================="
echo "Setup complete! 🎉"
echo ""
echo "Next steps:"
echo "1. Make sure your LYWSD03MMC sensor has ATC firmware installed"
echo "2. Run: npm run dev"
echo "3. Your sensor data should start appearing!"
echo ""
echo "For more information, see README.md"
