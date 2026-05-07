#!/bin/bash

# Open Terracotta Forge preview in default browser

echo "🔥 Opening Terracotta Forge Design Preview..."
echo ""
echo "Features to test:"
echo "  ✓ Move mouse to see grid distortion"
echo "  ✓ Hover over cards for molten glow effect"
echo "  ✓ Click 'Test Run' button for hammer animation"
echo "  ✓ Watch ember particles float upward"
echo "  ✓ Observe lava waves at bottom"
echo ""

# Detect OS and open accordingly
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    open preview.html
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    # Linux
    xdg-open preview.html
else
    # Windows (Git Bash)
    start preview.html
fi

echo "Preview opened in your default browser!"
echo ""
echo "💡 Tip: Open browser DevTools (F12) to inspect elements and see CSS variables"
