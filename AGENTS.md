# AGENTS.md - Dark Mode Extension

## Project Overview

This is a browser userscript that adds a floating toggle to manually enable dark mode per-website. It's a single JavaScript file (`dark-mode-userscript.js`) that runs in userscript managers like Tampermonkey, Greasemonkey, or Safari Userscripts.

## Build / Lint / Test Commands

### This Project Has No Build System

This is a vanilla JavaScript userscript with no dependencies, build tools, or test framework.

- **No npm/pnpm/yarn** - No package.json exists
- **No linting** - No ESLint, Prettier, or other linting configured
- **No tests** - No test framework configured

### Manual Verification

To verify the script works:

1. Install the script in a userscript manager (Tampermonkey, Greasemonkey, Safari Userscripts)
2. Open any website
3. Click the floating toggle button (☀️/🌙) in the bottom-right corner
4. Verify dark mode applies correctly

## Code Style Guidelines

### General Principles

- Keep the userscript as a single self-contained file
- Use ES6+ JavaScript features (const/let, arrow functions, template literals)
- Run at `document-start` to prevent flash of unstyled content

### Naming Conventions

- **Variables/Functions**: camelCase (e.g., `isEnabledForDomain`, `injectStylesAndUI`)
- **Constants**: UPPER_SNAKE_CASE for magic values (e.g., `GM_getValue`, `GM_setValue`)
- **CSS Classes**: kebab-case with `extension-` prefix (e.g., `extension-dark-mode`)
- **IDs**: kebab-case (e.g., `dark-mode-toggle-btn`, `dark-mode-core-css`)

### Formatting

- Use 4 spaces for indentation
- Maximum line length: 100 characters
- Use template literals for multi-line strings (CSS)
- One blank line between function definitions
- Userscript metadata block at top using `// ==UserScript==` format

### Imports/Dependencies

- No external dependencies allowed
- Use native browser APIs only
- Use Tampermonkey GM_ APIs with fallbacks to localStorage

### Error Handling

- Always wrap storage operations (GM_getValue, GM_setValue, localStorage) in try-catch
- Provide fallback values when storage fails
- Use console.warn for non-critical errors, never console.error for expected failures

### CSS Guidelines

- Use CSS filters for dark mode: `filter: invert(1) hue-rotate(180deg) brightness(0.9) contrast(1.1) !important`
- Apply `color-scheme: dark !important` to native UI elements
- Use `transition: filter 0.3s ease, background-color 0.3s ease` for smooth toggling
- Always re-invert media elements (img, video, canvas, svg, iframe), do **not** re-invert `picture` elements to prevent double-inversion.
- Use `!important` for critical styles
- Use highest z-index (2147483647) for the toggle button

### Userscript Best Practices

- Include all required metadata headers (@name, @namespace, @version, @match, @run-at, @grant)
- Use `@run-at document-start` to prevent white flash
- Implement SPA navigation handling via history.pushState/replaceState overrides AND a MutationObserver on `document.body` for destructive re-renders
- Handle multi-frame apps by aborting duplicate scripts in iframes (`window !== window.top`)
- Register GM_registerMenuCommand for keyboard access

### Security

- Never expose sensitive data in console logs
- Validate domain before storing preferences
- Use safe DOM methods (createElement, appendChild)

## File Structure

```
dark-mode-extension/
├── README.md                  # User documentation
├── dark-mode-userscript.js    # Main userscript (single file)
└── AGENTS.md                  # This file
```

## Common Tasks

### Adding New CSS Filters

Edit the `css` template literal in `dark-mode-userscript.js:56-132`. Add new selectors following the existing pattern.

### Adding New Media Elements to Re-invert

Update the selector list at lines 67-72 to include additional media tags.

### Changing Toggle Button Position

Edit CSS properties in `#dark-mode-toggle-btn` block (lines 78-130): `bottom`, `right`, `width`, `height`, etc.

**Runtime position change**: Right-click the toggle button to cycle through 4 positions:
- bottom-right (default)
- bottom-left
- top-right  
- top-left

The position preference is stored per-domain in `dark_mode_position_{domain}`.

### Testing Changes

1. Edit `dark-mode-userscript.js`
2. Reload the script in your userscript manager
3. Refresh the target website
4. Test the toggle functionality
