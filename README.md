# Git Simplified Chinese

为 [Vinzent 的 Obsidian Git](https://github.com/Vinzent03/obsidian-git) 提供简体中文的独立伴侣插件。已在 Windows、Obsidian 1.15.1 和 Git 2.44.0 验证。需要先安装并启用原版 Git。

侧栏、提交菜单、设置、命令面板和常见通知可显示中文。关闭「Git Simplified Chinese」即可恢复英文界面。文件名、分支名和提交说明按原文显示，Git 操作由原版插件处理。

- [安装与使用说明](使用说明.md)
- [下载发布版本](https://github.com/aradia0001/obsidian-git-zh-cn/releases/latest)

## 维护

仓库根目录保留运行源码和独立 JSON 词表。运行 `npm run build`，在 `dist/` 生成带内嵌词表的 Release 文件。也可运行 `node build-release.cjs <输出目录>` 指定位置。

## 许可证

本项目采用 [MIT](LICENSE) 许可证，署名 aradia0001。
