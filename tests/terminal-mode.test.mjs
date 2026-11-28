import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(
  new URL("../userscripts/terminal-mode.user.js", import.meta.url),
  "utf8",
);

function makePage(existingInstance) {
  let fetchArgs;
  const window = {
    fetch: async function(...args) {
      fetchArgs = args;
      return { ok: true };
    },
  };
  if (existingInstance) window.__GPT_DIL_TERMINAL_MODE__ = existingInstance;

  class FakeXMLHttpRequest {
    open(method, url) {
      this.method = method;
      this.url = url;
    }
    send(body) {
      this.sentBody = body;
      return "sent";
    }
  }

  const nativeFetch = window.fetch;
  const nativeOpen = FakeXMLHttpRequest.prototype.open;
  const nativeSend = FakeXMLHttpRequest.prototype.send;
  const context = {
    window,
    XMLHttpRequest: FakeXMLHttpRequest,
    console: { info() {} },
  };
  vm.runInNewContext(source, context);

  return {
    window,
    XMLHttpRequest: FakeXMLHttpRequest,
    nativeFetch,
    nativeOpen,
    nativeSend,
    getFetchArgs: () => fetchArgs,
  };
}

test("does not intercept fetch or modify conversation request bodies", async () => {
  const page = makePage();
  const rawBody = JSON.stringify({
    messages: [{ author: { role: "user" }, content: { content_type: "text", parts: ["hello"] } }],
    model: "auto",
    system_hints: ["reason"],
  });
  const init = { method: "POST", body: rawBody };

  assert.equal(page.window.fetch, page.nativeFetch);
  await page.window.fetch("https://chatgpt.com/backend-api/f/conversation", init);
  assert.equal(page.getFetchArgs()[0], "https://chatgpt.com/backend-api/f/conversation");
  assert.equal(page.getFetchArgs()[1], init);
  assert.equal(page.getFetchArgs()[1].body, rawBody);
});

test("does not intercept XMLHttpRequest or modify sent bodies", () => {
  const page = makePage();
  const rawBody = JSON.stringify({ messages: [{ content: { parts: ["hello"] } }] });
  const xhr = new page.XMLHttpRequest();

  assert.equal(page.XMLHttpRequest.prototype.open, page.nativeOpen);
  assert.equal(page.XMLHttpRequest.prototype.send, page.nativeSend);
  xhr.open("POST", "https://chatgpt.com/backend-api/conversation");
  assert.equal(xhr.send(rawBody), "sent");
  assert.equal(xhr.sentBody, rawBody);
});

test("reports inactive status and exposes stop control", () => {
  const page = makePage();
  const instance = page.window.__GPT_DIL_TERMINAL_MODE__;

  assert.equal(instance.version, "0.2.0");
  assert.equal(instance.active, false);
  assert.match(instance.reason, /No native Terminal Mode request field/);
  instance.stop();
  assert.equal(page.window.__GPT_DIL_TERMINAL_MODE__, undefined);
});

test("stops a previous Terminal Mode instance before installing the inactive version", () => {
  let stopped = false;
  const page = makePage({ stop() { stopped = true; } });

  assert.equal(stopped, true);
  assert.equal(page.window.__GPT_DIL_TERMINAL_MODE__.active, false);
});
