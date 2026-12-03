"use strict";

const { readFileSync } = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const test = require("node:test");

const source = path.join(__dirname, "..");
const gitId = "obsidian-git";

async function loadCompanion() {
  const notices = [];
  class Notice {
    constructor(message) {
      this.message = message;
      notices.push(this);
    }
    hide() {
      this.hidden = true;
    }
  }
  const commands = new Map();
  let git = null;
  let installed = false;
  let onLayoutReady;
  let onInterval;
  const registry = {
    getPlugin: (id) => id === gitId ? git : null,
    getPluginManifest: (id) => id === gitId && installed ? { id } : null,
    enabledPlugins: new Set(),
  };
  const workspace = {
    layoutReady: false,
    containerEl: { ownerDocument: {} },
    on() {},
    onLayoutReady(callback) { onLayoutReady = callback; },
    getLeavesOfType: () => [],
  };
  const sandbox = {
    module: { exports: {} },
    require: (name) => {
      assert.equal(name, "obsidian");
      return { Plugin: class {}, Notice };
    },
    window: {
      setInterval(callback) { onInterval = callback; },
      setTimeout() { return 1; },
      clearTimeout() {},
    },
  };
  vm.runInNewContext(readFileSync(path.join(source, "main.js"), "utf8"), sandbox, { filename: "main.js" });

  const plugin = new sandbox.module.exports();
  plugin.manifest = { id: "git-zh-cn" };
  plugin.app = {
    plugins: registry,
    commands: { findCommand: (id) => commands.get(id) },
    workspace,
    vault: {
      configDir: ".obsidian",
      adapter: { read: (filename) => readFileSync(path.join(source, path.basename(filename)), "utf8") },
    },
  };
  plugin.watchDocument = () => {};
  plugin.registerEvent = () => {};
  plugin.registerInterval = () => {};
  await plugin.onload();

  return {
    plugin, notices, commands, registry, workspace,
    finishLayout() {
      workspace.layoutReady = true;
      onLayoutReady();
    },
    tick() { onInterval(); },
    installGit() { installed = true; },
    loadGit() { git = {}; },
    unloadGit() { git = null; },
  };
}

function textElement(text) {
  const child = { data: text, isConnected: true };
  const element = {
    ownerDocument: {
      createTreeWalker() {
        let returned = false;
        return { nextNode() { if (returned) return null; returned = true; return child; } };
      },
    },
  };
  return { element, child };
}

function control(attributes) {
  const values = new Map(Object.entries(attributes));
  return {
    getAttribute: (name) => values.get(name) ?? null,
    hasAttribute: (name) => values.has(name),
    setAttribute: (name, value) => values.set(name, value),
    removeAttribute: (name) => values.delete(name),
    matches: (selector) => selector.includes("[data-path]") && values.has("data-path"),
    isConnected: true,
  };
}

test("explains missing and disabled Git once per state and waits for layout", async () => {
  const app = await loadCompanion();
  app.tick();
  assert.equal(app.notices.length, 0);
  app.finishLayout();
  app.tick();
  assert.equal(app.notices.length, 1);
  assert.match(app.notices[0].message, /未安装 Vinzent 的 Git 插件/);

  app.installGit();
  app.tick();
  app.tick();
  assert.equal(app.notices.length, 2);
  assert.ok(app.notices[0].hidden);
  assert.match(app.notices[1].message, /已安装，但尚未启用/);

  app.registry.enabledPlugins.add(gitId);
  app.tick();
  assert.ok(app.notices[1].hidden);
  assert.equal(app.notices.length, 2, "an enabled dependency may still be loading");
  app.loadGit();
  app.tick();
  assert.equal(app.notices.length, 2);

  app.unloadGit();
  app.registry.enabledPlugins.delete(gitId);
  app.tick();
  assert.equal(app.notices.length, 3);
  app.plugin.onunload();
  app.tick();
  assert.ok(app.notices[2].hidden);
  assert.equal(app.notices.length, 3);
});

test("localizes Git UI while preserving a filename and a typed commit message", async () => {
  const { plugin, commands, loadGit } = await loadCompanion();
  loadGit();
  const command = { id: "obsidian-git:push2", name: "Git: Push" };
  commands.set(command.id, command);
  plugin.syncCommands();
  assert.equal(command.name, "Git: 推送");

  const { element, child } = textElement("Staged Changes");
  const button = control({ "aria-label": "Push" });
  const file = control({ "data-path": "Push", "aria-label": "Push" });
  const message = control({ placeholder: "Commit Message" });
  message.value = "Push";
  const sidebar = {
    querySelectorAll(selector) {
      if (selector.includes(".repository-notice")) return [element];
      if (selector.includes(".nav-buttons-container")) return [button, file, message];
      return [];
    },
  };
  plugin.translateView(sidebar);
  assert.equal(child.data, "已暂存的更改");
  assert.equal(button.getAttribute("aria-label"), "推送");
  assert.equal(file.getAttribute("aria-label"), "Push");
  assert.equal(file.getAttribute("data-path"), "Push");
  assert.equal(message.getAttribute("placeholder"), "提交说明");
  assert.equal(message.value, "Push");
  assert.equal(plugin.settingText("Merge strategy"), "合并策略");
  assert.equal(plugin.noticeText("Committed 1 file"), "已提交 1 个文件。");
  assert.equal(plugin.settingText("Unknown upstream label"), "Unknown upstream label");

  plugin.onunload();
  assert.equal(child.data, "Staged Changes");
  assert.equal(button.getAttribute("aria-label"), "Push");
  assert.equal(message.getAttribute("placeholder"), "Commit Message");
  assert.equal(command.name, "Git: Push");
  assert.equal(message.value, "Push");
  assert.equal(file.getAttribute("data-path"), "Push");
});
