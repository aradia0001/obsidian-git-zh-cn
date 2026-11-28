# Git Simplified Chinese

A companion plugin that translates the interface of [Vinzent's Git plugin](https://github.com/Vinzent03/obsidian-git) into Simplified Chinese. It covers the Source Control sidebar, commit menu, settings, command palette, and common notifications. File names, branch names, and commit messages are displayed as entered.

## Installation

1. In Obsidian, open **Settings → Community plugins**, install **Git** by Vinzent, and enable it.
2. Search for **Git Simplified Chinese** in Community plugins. Install it and turn it on.
3. For a manual installation, download the ZIP from [GitHub Releases](https://github.com/aradia0001/obsidian-git-zh-cn/releases/latest). Extract the `git-zh-cn` folder into your vault's `.obsidian/plugins/`, refresh the installed plugins list, and enable **Git Simplified Chinese**. The Release files `main.js` and `manifest.json` can also be installed directly in that folder.

Tested on Windows with Obsidian 1.15.1 and Git 2.44.0.

## Usage

- Press `Ctrl+P` and select **Git: 打开源代码管理侧栏** to open the Source Control sidebar in Chinese.
- Open **Settings → Git** for translated settings. The commit menu, commands, and common notifications are also translated.
- To restore the English interface, turn off **Git Simplified Chinese** in Community plugins and leave **Git** enabled.

## 简体中文

本插件为 [Vinzent 的 Obsidian Git](https://github.com/Vinzent03/obsidian-git) 提供简体中文界面。先安装并启用原版 **Git**，再安装并启用 **Git Simplified Chinese**。侧栏、提交菜单、设置、命令面板和常见通知可显示中文。文件名、分支名和提交说明按原文显示，Git 操作由原版插件处理。

按 `Ctrl+P` 搜索「打开源代码管理侧栏」，或进入「设置 → Git」查看中文选项。关闭 **Git Simplified Chinese** 即可恢复英文。 [中文安装与使用说明](使用说明.md)

## Build

Run `npm run build` to create the Release files in `dist/`. The build embeds the two translation catalogs in `main.js`. To specify an output directory, run `node build-release.cjs <output-directory>`.

## License

[MIT](LICENSE), copyright aradia0001.
