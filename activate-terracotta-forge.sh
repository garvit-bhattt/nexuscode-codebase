#!/bin/bash

echo "🔥 Activating Terracotta Forge Theme..."
echo ""

# Check if we're in the right directory
if [ ! -d "OnlineJudgeFE" ]; then
    echo "❌ Error: OnlineJudgeFE directory not found!"
    echo "Please run this script from the project root directory."
    exit 1
fi

# Find the store file
STORE_FILE="OnlineJudgeFE/src/store/index.js"

if [ ! -f "$STORE_FILE" ]; then
    echo "❌ Error: Store file not found at $STORE_FILE"
    exit 1
fi

echo "📝 Updating default theme in store..."

# Backup the original file
cp "$STORE_FILE" "$STORE_FILE.backup"

# Replace the default theme
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    sed -i '' "s/theme: 'cyber-monolith'/theme: 'terracotta-forge'/g" "$STORE_FILE"
    sed -i '' "s/theme: 'nexus-desktop-black'/theme: 'terracotta-forge'/g" "$STORE_FILE"
    sed -i '' "s/theme: 'claude-light'/theme: 'terracotta-forge'/g" "$STORE_FILE"
else
    # Linux
    sed -i "s/theme: 'cyber-monolith'/theme: 'terracotta-forge'/g" "$STORE_FILE"
    sed -i "s/theme: 'nexus-desktop-black'/theme: 'terracotta-forge'/g" "$STORE_FILE"
    sed -i "s/theme: 'claude-light'/theme: 'terracotta-forge'/g" "$STORE_FILE"
fi

echo "✅ Default theme set to 'terracotta-forge'"
echo ""
echo "🔨 Next steps:"
echo "  1. Rebuild the frontend:"
echo "     cd OnlineJudgeFE && npm run build"
echo ""
echo "  2. Or start dev server:"
echo "     cd OnlineJudgeFE && npm run dev"
echo ""
echo "  3. Open http://localhost:8080 in your browser"
echo ""
echo "🎨 You should see:"
echo "  ✓ Pure black background"
echo "  ✓ Terracotta colored accents"
echo "  ✓ Sharp square corners"
echo "  ✓ Thick borders on cards"
echo "  ✓ Grid warping with mouse movement"
echo "  ✓ Ember particles floating upward"
echo "  ✓ Lava waves at the bottom"
echo ""
echo "📖 For more info, see: TERRACOTTA_FORGE_APPLIED.md"
echo ""
echo "🔥 Terracotta Forge is ready to ignite!"
