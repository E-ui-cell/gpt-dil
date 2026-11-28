# Terminal Mode userscript

Install the [Terminal Mode userscript](https://raw.githubusercontent.com/E-ui-cell/gpt-dil/main/userscripts/terminal-mode.user.js) in Tampermonkey.

This is a separate Tampermonkey userscript named "GPT-DIL - Terminal Mode". It does not replace or modify the existing Plain Text Payload userscript.

## Current status

Terminal Mode is intentionally inactive in version 0.2.0.

The previous implementation appended a formatting instruction to the latest user message. That polluted conversation content and was not a native Terminal Mode setting. The prompt injection has been removed.

The sanitized protocol capture in evidence/chatgpt-web-model-baseline-2026-11-28.json records the native Think hint system_hints: ["reason"], but it does not identify a Terminal Mode or plain-output request field. The script therefore does not guess a field name or value.

## What version 0.2.0 changes

- Does not intercept fetch or XMLHttpRequest.
- Does not modify request payloads.
- Does not append text to user messages.
- Stops an earlier Terminal Mode instance when its stop hook is available.
- Exposes window.__GPT_DIL_TERMINAL_MODE__ with active: false and the reason it is inactive.

## What is needed to implement the actual mode

A verified ChatGPT web request field and value that control terminal/plain output are required. An API field from a different endpoint is not evidence that the private ChatGPT web conversation endpoint accepts the same field.

The script must remain inactive until that field is established from an actual request capture or an authoritative protocol definition.
