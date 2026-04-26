#!/bin/bash
# NexusCode Proctor macOS Installer (Gatekeeper Bypass)
set -e

echo "🚀 Downloading NexusCode Proctor for macOS..."
TEMP_DMG="/tmp/nexuscode-proctor.dmg"
curl -# -L -o "$TEMP_DMG" "https://downloads.nexuscode.codes/downloads/nexuscode-proctor-mac.dmg"

echo "💿 Mounting Disk Image..."
MOUNT_INFO=$(hdiutil attach "$TEMP_DMG" -nobrowse)
MOUNT_DIR=$(echo "$MOUNT_INFO" | grep -o '/Volumes/.*')

echo "📦 Installing application..."
# Remove old version if it exists to prevent conflicts
if [ -d "/Applications/nexuscode-proctor.app" ]; then
    echo "♻️  Removing older version..."
    rm -rf "/Applications/nexuscode-proctor.app"
fi

# Copy the app from the DMG to Applications
cp -R "$MOUNT_DIR"/*.app /Applications/

echo "🧹 Cleaning up..."
hdiutil detach "$MOUNT_DIR" -quiet
rm "$TEMP_DMG"

echo ""
echo "=================================================="
echo "✅ INSTALLATION COMPLETE!"
echo "=================================================="
echo "Because you installed via terminal, the macOS Gatekeeper"
echo "quarantine flag has been safely bypassed."
echo ""
echo "🎉 You can now open 'nexuscode-proctor' from Launchpad!"
echo "=================================================="
echo ""
