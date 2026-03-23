# Quick URL Search Chrome Extension

A Chrome extension that enhances the omnibox (address bar) with quick URL search functionality.

## Features

- Type `qs` followed by search terms to get URL suggestions
- Shows URLs first in suggestions, then opens them on Enter
- Includes pre-configured popular websites
- Supports direct URL navigation
- Fallback to Google search for unknown terms

## Installation

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" in the top right
3. Click "Load unpacked"
4. Select this project folder

## Usage

1. Type `qs` in the address bar
2. Add your search term (e.g., `qs google`, `qs github`)
3. Select from suggestions or press Enter
4. Use Alt+Enter to open in new tab

## Examples

- `qs google` → Navigate to Google
- `qs github` → Navigate to GitHub  
- `qs youtube.com` → Navigate to YouTube
- `qs https://example.com` → Navigate to exact URL

## Files

- `manifest.json` - Extension configuration
- `background.js` - Omnibox API implementation
- `popup.html` - Extension popup interface
- `icon*.png` - Extension icons
