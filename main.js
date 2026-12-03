"use strict";

const { MenuItem, Modal, Notice, Plugin } = require("obsidian");

const GIT_ID = "obsidian-git";
const GIT_DEPENDENCY_NOTICES = {
  missing: "Git Simplified Chinese：未安装 Vinzent 的 Git 插件。请在「设置 → 第三方插件」安装并启用 Git。",
  disabled: "Git Simplified Chinese：Vinzent 的 Git 插件已安装，但尚未启用。请在「设置 → 第三方插件」开启 Git。",
};
const VIEW_TYPES = ["git-view", "git-history-view", "git-read-only-file-view", "split-diff-view", "diff-view"];
const VIEW_ROOTS = VIEW_TYPES.map((type) => `.workspace-leaf-content[data-type="${type}"]`).join(",");
const EXTERNAL_ROOTS = ".modal-container, .vertical-tab-content, .side-dock-ribbon, .status-bar";
const WATCH_ROOTS = `${VIEW_ROOTS}, ${EXTERNAL_ROOTS}, .workspace-tab-header`;
const GROUP_LABELS = [".staged", ".changes", ".conflicts", ".pulled"]
  .map((group) => `${group} > .nav-folder-title:not([aria-label]) > .nav-folder-title-content`);
const OVERFLOW_ROW = ".git-view .nav-file-title:not(.is-clickable):not([data-path])";
const SIDE_TEXT = [...GROUP_LABELS, ".repository-notice p", ".repository-actions button", `${OVERFLOW_ROW} > .nav-file-title-content`]
  .join(",");
const SIDE_LABELS = [
  ".nav-buttons-container [aria-label]",
  ".git-tools .buttons [aria-label]",
  ".git-tools .type[aria-label]",
  ".git-commit-msg-clear-button",
  "[data-icon].clickable-icon",
  "textarea.obsidian-git-commit-message-input",
  ".git-view textarea[placeholder]",
  ".git-diff-view .clickable-icon",
  OVERFLOW_ROW,
].join(",");
const ATTRIBUTES = ["aria-label", "title", "placeholder", "data-tooltip", "data-tooltip-content", "alt"];
const PLUGIN_ID = "git-zh-cn";
const SAFE_NOTICE_STACK = /\b(?:displayMessage|displayError|showNotice|onAuthFailure|init|report\w+Result|performCloneNewRepo|runRawCommand|ensure\w+|setPausedAutomatics)\b[^\n]*plugin:obsidian-git:\d+:\d+/;

function normalize(text) {
  return text.trim().replace(/\s+/g, " ");
}

function lookup(dictionary, text) {
  if (typeof text !== "string") return text;
  if (Object.hasOwn(dictionary, text)) return dictionary[text];
  const key = normalize(text);
  return Object.hasOwn(dictionary, key) ? dictionary[key] : text;
}

function firstPluginIsGit(stack) {
  const caller = Array.from(stack.matchAll(/(?:^|[\s(])plugin:([^:\s]+):\d+:\d+(?:\)|$)/gm))
    .find((match) => match[1] !== PLUGIN_ID);
  return caller?.[1] === GIT_ID;
}

module.exports = class GitChinese extends Plugin {
  async onload() {
    this.changes = new Map();
    this.commandChanges = new Map();
    this.gitModals = new Set();
    this.gitNotices = new WeakSet();
    this.observers = new Map();
    this.pendingFrame = null;
    this.active = true;
    this.dependencyIssue = null;
    this.dependencyNotice = null;

    const directory = this.manifest.dir ?? `${this.app.vault.configDir}/plugins/${this.manifest.id}`;
    const readCatalog = async (filename) =>
      JSON.parse(await this.app.vault.adapter.read(`${directory}/${filename}`));
    [this.settingsText, this.ui] = await Promise.all([
      readCatalog("settings-zh-cn.json"),
      readCatalog("ui-zh-cn.json"),
    ]);
    if (!this.active) return;
    this.patterns = {};
    for (const [key, patterns] of Object.entries({
      sidebar: this.ui.sidebarPatterns,
      views: this.ui.viewPatterns,
      modals: this.ui.modalPatterns,
      notices: this.ui.notices.patterns,
      statusBar: this.ui.statusBarPatterns,
    })) {
      this.patterns[key] = (patterns ?? []).map(({ source, replacement }) => [new RegExp(source), replacement]);
    }
    this.lowercaseNotices = Object.fromEntries(
      Object.entries(this.ui.notices.exact).map(([english, chinese]) => [normalize(english).toLowerCase(), chinese]),
    );
    this.patterns.lowercaseNotices = this.patterns.notices.map(([pattern, replacement]) => [
      new RegExp(pattern.source, "i"), replacement,
    ]);
    this.installHooks();
    this.watchDocument(this.app.workspace.containerEl.ownerDocument);
    this.registerEvent(this.app.workspace.on("window-open", (_workspaceWindow, newWindow) => {
      if (newWindow?.document) this.watchDocument(newWindow.document);
      this.schedule();
    }));
    this.registerEvent(this.app.workspace.on("layout-change", () => this.schedule()));
    this.registerInterval(window.setInterval(() => {
      this.checkGitDependency();
      this.syncCommands();
      const page = this.app.setting?.getCurrentPageEl?.();
      if (page?.isConnected && !this.observers.has(page.ownerDocument)) this.schedule();
    }, 750));
    this.app.workspace.onLayoutReady(() => {
      this.checkGitDependency();
      this.schedule();
    });
    this.translate();
  }

  onunload() {
    this.active = false;
    this.dependencyNotice?.hide();
    if (this.pendingFrame !== null) window.clearTimeout(this.pendingFrame);
    for (const observer of this.observers.values()) observer.disconnect();
    for (const [node, entries] of this.changes) this.restoreNode(node, entries);
    for (const [command, { before, after }] of this.commandChanges) {
      if (command.name === after) command.name = before;
    }
    this.changes.clear();
    this.commandChanges.clear();
    this.observers.clear();
    this.gitModals.clear();
  }

  wrap(target, method, handler) {
    const original = target?.[method];
    if (typeof original !== "function") return;
    const invoke = (receiver, args) => {
      if (!this.active) return original.apply(receiver, args);
      return handler.call(this, original, receiver, args);
    };
    const wrapped = function (...args) {
      return invoke(this, args);
    };
    target[method] = wrapped;
    this.register(() => {
      if (target[method] === wrapped) target[method] = original;
    });
  }

  installHooks() {
    this.wrap(MenuItem?.prototype, "setTitle", function (original, item, args) {
      const result = original.apply(item, args);
      const translated = lookup(this.ui.menus, args[0]);
      if (translated !== args[0] && firstPluginIsGit(new Error().stack ?? "")) {
        this.translateNodes(item.titleEl, (value) => lookup(this.ui.menus, value));
      }
      return result;
    });
    this.wrap(Modal?.prototype, "open", function (original, modal, args) {
      const gitOwned = firstPluginIsGit(new Error().stack ?? "");
      const result = original.apply(modal, args);
      if (gitOwned && modal.containerEl) {
        this.gitModals.add(modal.containerEl);
        this.schedule();
      }
      return result;
    });
    this.wrap(Notice?.prototype, "setAutoHide", function (original, notice, args) {
      const result = original.apply(notice, args);
      const stack = new Error().stack ?? "";
      if (firstPluginIsGit(stack) && SAFE_NOTICE_STACK.test(stack)) {
        this.gitNotices.add(notice);
        this.translateNodes(notice.messageEl, (value) => this.noticeText(value));
      }
      return result;
    });
    this.wrap(Notice?.prototype, "setMessage", function (original, notice, args) {
      const result = original.apply(notice, args);
      if (this.gitNotices.has(notice)) {
        this.translateNodes(notice.messageEl, (value) => this.noticeText(value));
      }
      return result;
    });
  }

  watchDocument(doc) {
    if (this.observers.has(doc) || !doc.body) return;
    const observer = new doc.defaultView.MutationObserver((records) => {
      if (records.some((record) => this.isRelevant(record))) this.schedule();
    });
    observer.observe(doc.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...ATTRIBUTES, "data-type"],
    });
    this.observers.set(doc, observer);
  }

  isRelevant(record) {
    const target = record.target.nodeType === 1 ? record.target : record.target.parentElement;
    if (target?.closest(WATCH_ROOTS)) return true;
    return Array.from(record.addedNodes).some((node) =>
      node.nodeType === 1 && (node.matches(WATCH_ROOTS) || node.querySelector(WATCH_ROOTS)),
    );
  }

  schedule() {
    if (!this.active || this.pendingFrame !== null) return;
    this.pendingFrame = window.setTimeout(() => {
      this.pendingFrame = null;
      if (this.active) this.translate();
    }, 16);
  }

  gitPlugin() {
    return this.app.plugins?.getPlugin?.(GIT_ID);
  }

  checkGitDependency() {
    if (!this.active || !this.app.workspace.layoutReady) return;
    const plugins = this.app.plugins;
    if (!plugins?.getPluginManifest || !plugins.enabledPlugins?.has) return;

    let issue = null;
    if (!this.gitPlugin()) {
      if (!plugins.getPluginManifest(GIT_ID)) issue = "missing";
      else if (!plugins.enabledPlugins.has(GIT_ID)) issue = "disabled";
    }
    if (issue === this.dependencyIssue) return;

    this.dependencyIssue = issue;
    this.dependencyNotice?.hide();
    this.dependencyNotice = issue ? new Notice(GIT_DEPENDENCY_NOTICES[issue]) : null;
  }

  syncCommands() {
    const git = this.gitPlugin();
    let changed = false;
    for (const [command, { before, after }] of this.commandChanges) {
      if (!git || this.app.commands?.findCommand?.(command.id) !== command) {
        if (command.name === after) command.name = before;
        this.commandChanges.delete(command);
        changed = true;
      }
    }
    if (!git) return changed;
    for (const [id, labels] of Object.entries(this.ui.commands)) {
      const command = this.app.commands?.findCommand?.(`${GIT_ID}:${id}`);
      if (!command || typeof command.name !== "string") continue;
      const before = command.name;
      const prefix = before.startsWith("Git: ") ? "Git: " : "";
      const english = before.slice(prefix.length);
      const translations = Array.isArray(labels) ? labels : [labels];
      const label = translations.find(({ en }) => en === english);
      if (!label) continue;
      const after = prefix + label.zh;
      if (before === after) continue;
      this.commandChanges.set(command, { before, after });
      command.name = after;
      changed = true;
    }
    return changed;
  }

  updateValue(node, attribute, translate) {
    const access = attribute
      ? { get: () => node.getAttribute(attribute), set: (value) => node.setAttribute(attribute, value) }
      : { get: () => node.data, set: (value) => { node.data = value; } };
    const before = access.get();
    if (typeof before !== "string" || !before.trim()) return;
    const after = translate(before);
    if (typeof after !== "string" || before === after) return;
    let entries = this.changes.get(node);
    if (!entries) this.changes.set(node, entries = new Map());
    entries.set(attribute, { before, after });
    access.set(after);
  }

  restoreNode(node, entries) {
    for (const [attribute, { before, after }] of entries) {
      if (attribute) {
        if (node.getAttribute(attribute) !== after) continue;
        if (before === null) node.removeAttribute(attribute);
        else node.setAttribute(attribute, before);
      } else if (node.data === after) {
        node.data = before;
      }
    }
  }

  translateNodes(root, translate, skip = "") {
    if (!root) return;
    const walker = root.ownerDocument.createTreeWalker(root, 4);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (skip && node.parentElement?.closest(skip)) continue;
      this.updateValue(node, "", translate);
    }
  }

  translateAttributes(element, translate) {
    if (element.matches("option")) return;
    for (const attr of ATTRIBUTES) {
      if (element.hasAttribute(attr)) this.updateValue(element, attr, translate);
    }
  }

  translate() {
    this.syncCommands();
    for (const [node, entries] of this.changes) {
      if (!node.isConnected) {
        this.restoreNode(node, entries);
        this.changes.delete(node);
      }
    }
    for (const modal of this.gitModals) {
      if (modal.isConnected) this.translateModal(modal);
      else this.gitModals.delete(modal);
    }
    const git = this.gitPlugin();
    if (!git) return;
    for (const [doc, observer] of this.observers) {
      if (doc.defaultView?.closed) {
        observer.disconnect();
        this.observers.delete(doc);
        continue;
      }
      for (const root of doc.querySelectorAll(VIEW_ROOTS)) this.translateView(root);
      for (const ribbon of doc.querySelectorAll(".side-dock-ribbon-action[aria-label], .side-dock-ribbon .clickable-icon[aria-label]")) {
        this.translateAttributes(ribbon, (value) =>
          value === "Open Git source control" ? lookup(this.ui.views, value) : value);
      }
    }
    for (const type of VIEW_TYPES) {
      for (const leaf of this.app.workspace.getLeavesOfType(type)) {
        const viewLabel = (value) => this.withPatterns(this.ui.views, "views", value);
        this.translateNodes(leaf.tabHeaderInnerTitleEl, viewLabel);
        if (leaf.tabHeaderEl) this.translateAttributes(leaf.tabHeaderEl, viewLabel);
      }
    }
    this.translateSettings(git);
    this.translateStatusBar(git.statusBar?.statusBarEl);
  }

  translateView(root) {
    const side = (value) => this.withPatterns(this.ui.sidebar, "sidebar", value);
    const views = (value) => this.withPatterns(this.ui.views, "views", value);
    for (const label of root.querySelectorAll(SIDE_TEXT)) this.translateNodes(label, side);
    for (const control of root.querySelectorAll(SIDE_LABELS)) {
      if (control.matches("[data-path], .nav-folder-title")) continue;
      this.translateAttributes(control, (value) => views(side(value)));
    }
    for (const badge of root.querySelectorAll(".git-view .type[data-type]")) {
      const status = badge.getAttribute("data-type");
      const label = lookup(this.ui.statuses, status);
      const entries = this.changes.get(badge) ?? new Map();
      const existing = badge.getAttribute("title");
      const ours = entries.get("title");
      if (existing !== null && existing !== ours?.after) continue;
      if (status === label) {
        if (ours) {
          badge.removeAttribute("title");
          entries.delete("title");
        }
        continue;
      }
      if (existing === label) continue;
      entries.set("title", { before: null, after: label });
      this.changes.set(badge, entries);
      badge.setAttribute("title", label);
    }
    for (const label of root.querySelectorAll(".view-header-title")) this.translateNodes(label, views);
  }

  translateSettings(git) {
    const tab = git.settingsTab;
    const setting = this.app.setting;
    if (!tab || setting?.activeTab !== tab) return;
    const page = setting.getCurrentPageEl?.();
    if (page?.isConnected) this.watchDocument(page.ownerDocument);
    const translate = (value) => this.settingText(value);
    this.translateNodes(setting.titleTextEl, translate);
    for (const container of new Set([tab.containerEl, page])) {
      if (!container?.isConnected) continue;
      this.translateNodes(container, translate, "code, textarea, input, option:not([value]), [contenteditable='true']");
      for (const control of container.querySelectorAll("[aria-label], [title], [placeholder], [data-tooltip], img[alt]")) {
        this.translateAttributes(control, translate);
      }
    }
  }

  settingText(value) {
    const exact = lookup(this.settingsText, value);
    if (exact !== value) return exact;
    const key = normalize(value);
    let match = key.match(/^Color for oldest \((.*) or older\) commits$/);
    if (match) return `最旧提交的颜色（${match[1]} 或更早）`;
    match = value.match(/^Global: (.+)$/s);
    if (match) return `全局：${match[1]}`;
    match = value.match(/^Currently: (.+)$/s);
    if (match) return `当前：${match[1]}`;
    match = key.match(/^The oldest age in the line author coloring\. Everything older will have the same color\. Smallest valid age is "1d"\. Currently: (.+)$/);
    if (match) {
      const age = match[1] === "invalid!" ? "无效！" : match[1].replace(/^(.*) days$/, "$1 天");
      return `为代码行按提交时间着色时，早于此范围的提交使用相同颜色。最小值为 "1d"。当前：${age}`;
    }
    match = key.match(/^abcdef Author Name (.+)$/);
    if (match) return `abcdef 作者姓名 ${match[1]}`;
    return value;
  }

  translateModal(root) {
    const dictionary = this.ui.modals ?? this.ui.views;
    const translate = (value) => this.withPatterns(dictionary, "modals", value);
    this.translateNodes(root.querySelector(".modal-title"), translate);
    this.translateNodes(root.querySelector(".modal-content"), translate,
      "code, textarea, input, [contenteditable='true'], .suggestion-item, .git-merge-path");
    for (const control of root.querySelectorAll("button, input[placeholder], textarea[placeholder]")) {
      this.translateAttributes(control, translate);
    }
  }

  noticeText(value) {
    return this.withPatterns(this.ui.notices.exact, "notices", value);
  }

  translateStatusBar(root) {
    if (!root?.isConnected) return;
    const translate = (value) => this.withPatterns(this.ui.statusBar, "statusBar", value);
    this.translateAttributes(root, translate);
    for (const icon of root.querySelectorAll("[aria-label]")) this.translateAttributes(icon, translate);
    this.translateNodes(root.querySelector(".obsidian-git-statusbar-text"), translate);
    if (root.classList.contains("obsidian-git-statusbar-message") && !root.firstElementChild) {
      this.translateNodes(root, (value) => {
        if (!value.startsWith("Git: ")) return value;
        const english = value.slice(5);
        const chinese = this.withPatterns(this.lowercaseNotices, "lowercaseNotices", english);
        return english === chinese ? value : `Git: ${chinese}`;
      });
    }
  }

  withPatterns(dictionary, group, value) {
    const exact = lookup(dictionary, value);
    if (exact !== value) return exact;
    for (const [pattern, replacement] of this.patterns[group]) {
      if (pattern.test(value)) return value.replace(pattern, replacement);
    }
    return value;
  }
};
