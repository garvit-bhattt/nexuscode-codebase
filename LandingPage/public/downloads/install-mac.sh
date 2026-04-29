#!/bin/bash
# NexusCode Proctor macOS Installer (Gatekeeper Bypass)
set -e

echo "🚀 Downloading NexusCode Proctor for macOS..."
TEMP_DMG="/tmp/nexuscode-proctor.dmg"
# FIXED: Updated URL to use the main domain
curl -# -L -o "$TEMP_DMG" "https://nexuscode.codes/downloads/nexuscode-proctor-mac.dmg"

echo "💿 Mounting Disk Image..."
MOUNT_INFO=$(hdiutil attach "$TEMP_DMG" -nobrowse)
MOUNT_DIR=$(echo "$MOUNT_INFO" | grep -o '/Volumes/.*')

echo "📦 Installing application..."
if [ -d "/Applications/nexuscode-proctor.app" ]; then
    echo "♻️  Removing older version..."
    rm -rf "/Applications/nexuscode-proctor.app"
fi

# Copy the app from the DMG to Applications
cp -R "$MOUNT_DIR"/*.app /Applications/

# SECRET SAUCE: Remove the quarantine flag to bypass the "Damaged/Unidentified Developer" warning
echo "🛡️  Bypassing Gatekeeper security checks..."
xattr -rd com.apple.quarantine "/Applications/nexuscode-proctor.app"

echo "🧹 Cleaning up..."
hdiutil detach "$MOUNT_DIR" -quiet
rm "$TEMP_DMG"

echo ""
echo "=================================================="
echo "✅ INSTALLATION COMPLETE!"
echo "=================================================="
echo "The macOS Gatekeeper check has been safely bypassed."
echo "You can now open NexusCode Proctor from your Launchpad."
echo "=================================================="
echo ""

