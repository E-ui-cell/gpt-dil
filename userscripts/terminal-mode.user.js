// ==UserScript==
// @name         GPT-DIL - Terminal Mode
// @namespace    https://github.com/E-ui-cell/gpt-dil
// @version      0.2.0
// @description  Safely disables Terminal Mode until a native request field is verified; does not modify messages.
// @match        https://chatgpt.com/*
// @match        https://chat.openai.com/*
// @run-at       document-start
// @inject-into  page
// @noframes
// @grant        none
// @updateURL    https://raw.githubusercontent.com/E-ui-cell/gpt-dil/main/userscripts/terminal-mode.user.js
// @downloadURL  https://raw.githubusercontent.com/E-ui-cell/gpt-dil/main/userscripts/terminal-mode.user.js
// ==/UserScript==

(() => {
    "use strict";

    const VERSION = "0.2.0";
    const INSTANCE_KEY = "__GPT_DIL_TERMINAL_MODE__";
    const log = (...args) => console.info("[TerminalMode]", ...args);

    // Remove an older Terminal Mode instance. Version 0.1.0 exposes stop(),
    // which restores the original fetch and XMLHttpRequest methods.
    const previous = window[INSTANCE_KEY];
    if (previous && typeof previous.stop === "function") {
        previous.stop();
    }

    const instance = {
        version: VERSION,
        active: false,
        reason: "No native Terminal Mode request field has been verified in the captured ChatGPT web payload.",
        stop() {
            if (window[INSTANCE_KEY] === instance) {
                delete window[INSTANCE_KEY];
            }
            log("Stopped.");
        }
    };

    window[INSTANCE_KEY] = instance;

    // Deliberately install no fetch/XHR hooks and modify no request data.
    log("Inactive. No conversation messages or request payloads are modified.");
})();
