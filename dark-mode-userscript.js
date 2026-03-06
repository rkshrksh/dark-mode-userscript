// ==UserScript==
// @name         Auto Dark Mode (Opt-in)
// @namespace    https://rksh.me/
// @version      1.1
// @description  Adds a floating toggle to manually enable a smart dark mode theme per-website.
// @author       Rakesh Gautam
// @homepageURL  https://github.com/rkshrksh/dark-mode-userscript
// @supportURL   https://github.com/rkshrksh/dark-mode-userscript/issues
// @updateURL    https://raw.githubusercontent.com/rkshrksh/dark-mode-userscript/main/dark-mode-userscript.js
// @downloadURL  https://raw.githubusercontent.com/rkshrksh/dark-mode-userscript/main/dark-mode-userscript.js
// @match        *://*/*
// @run-at       document-start
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_registerMenuCommand
// ==/UserScript==

(function () {
    'use strict';

    const domain = window.location.hostname;

    // Fallback for Userscript managers (like the macOS Safari one) that don't fully support GM API
    function getSetting(key, defaultValue) {
        try {
            if (typeof GM_getValue !== 'undefined') {
                return GM_getValue(key, defaultValue);
            }
            const val = localStorage.getItem(key);
            return val !== null ? JSON.parse(val) : defaultValue;
        } catch (e) {
            return defaultValue;
        }
    }

    function setSetting(key, value) {
        try {
            if (typeof GM_setValue !== 'undefined') {
                GM_setValue(key, value);
            } else {
                localStorage.setItem(key, JSON.stringify(value));
            }
        } catch (e) {
            console.warn('Dark Mode: Cannot save setting.', e);
        }
    }

    // Check if user has explicitly enabled dark mode for this domain
    const isEnabledForDomain = getSetting(`dark_mode_${domain}`, false);

    // CSS styles to apply the dark mode
    const css = `
        html.extension-dark-mode {
             filter: invert(1) hue-rotate(180deg) brightness(0.9) contrast(1.1) !important;
             background-color: white !important;
        }

        /* Re-invert media elements to keep their original colors */
        html.extension-dark-mode img,
        html.extension-dark-mode video,
        html.extension-dark-mode iframe,
        html.extension-dark-mode canvas,
        html.extension-dark-mode svg,
        html.extension-dark-mode picture {
             filter: invert(1) hue-rotate(180deg) !important;
        }

        /* UI Toggle styles */
        #dark-mode-toggle-btn {
            position: fixed;
            bottom: 20px;
            right: 20px;
            z-index: 2147483647; /* Max z-index */
            background: #333;
            color: white;
            border: 2px solid #555;
            border-radius: 50%;
            width: 50px;
            height: 50px;
            font-size: 24px;
            cursor: pointer;
            box-shadow: 0 4px 6px rgba(0,0,0,0.3);
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.3s ease;
            user-select: none;
            opacity: 0.8;
        }
        #dark-mode-toggle-btn:hover {
            transform: scale(1.1);
            background: #555;
            opacity: 1;
        }
        #dark-mode-toggle-btn.active {
            background: #e2e8f0;
            color: #1a202c;
            border-color: #cbd5e1;
        }
    `;

    // 1. Inject CSS and UI
    function injectStylesAndUI() {
        if (!document.documentElement) return;

        // Inject Core CSS
        if (!document.getElementById('dark-mode-core-css')) {
            const style = document.createElement('style');
            style.id = 'dark-mode-core-css';
            style.textContent = css;
            document.documentElement.appendChild(style);
        }

        // Apply dark mode immediately if enabled to prevent flicker
        if (isEnabledForDomain) {
            document.documentElement.classList.add('extension-dark-mode');
        }
    }

    injectStylesAndUI();

    // 2. Create the floating button UI when body is ready
    function createToggleButton() {
        if (!document.body || document.getElementById('dark-mode-toggle-btn')) return;

        const btn = document.createElement('button');
        btn.id = 'dark-mode-toggle-btn';
        btn.innerHTML = isEnabledForDomain ? '☀️' : '🌙';
        btn.title = "Toggle Dark Mode for this site";
        if (isEnabledForDomain) btn.classList.add('active');

        btn.addEventListener('click', () => {
            const currentlyEnabled = document.documentElement.classList.contains('extension-dark-mode');

            if (currentlyEnabled) {
                document.documentElement.classList.remove('extension-dark-mode');
                setSetting(`dark_mode_${domain}`, false);
                btn.innerHTML = '🌙';
                btn.classList.remove('active');
            } else {
                document.documentElement.classList.add('extension-dark-mode');
                setSetting(`dark_mode_${domain}`, true);
                btn.innerHTML = '☀️';
                btn.classList.add('active');
            }
        });

        document.body.appendChild(btn);
    }

    // 3. Fallback check for SPA routing 
    // If navigation happens, ensure the dark mode class is applied/removed properly
    const observeNavigation = () => {
        const currentlyEnabledState = getSetting(`dark_mode_${window.location.hostname}`, false);
        if (currentlyEnabledState) {
            document.documentElement.classList.add('extension-dark-mode');
        } else {
            document.documentElement.classList.remove('extension-dark-mode');
        }
    };
    window.addEventListener('popstate', observeNavigation);

    const pushState = history.pushState;
    if (pushState) {
        history.pushState = function () {
            pushState.apply(history, arguments);
            observeNavigation();
        };
    }

    const replaceState = history.replaceState;
    if (replaceState) {
        history.replaceState = function () {
            replaceState.apply(history, arguments);
            observeNavigation();
        };
    }

    // Wait for body to append UI robustly
    function initUI() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', createToggleButton);
        } else {
            createToggleButton();
        }

        // Final fallback just in case
        setTimeout(createToggleButton, 1000);
    }
    initUI();

    // Register command in Tampermonkey menu
    if (typeof GM_registerMenuCommand !== "undefined") {
        GM_registerMenuCommand("Toggle Dark Mode (This Site)", () => {
            document.getElementById('dark-mode-toggle-btn')?.click();
        });
    }
})();
