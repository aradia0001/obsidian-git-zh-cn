"use strict";

const fs = require("node:fs");
const path = require("node:path");

if (process.argv.length !== 3) {
  throw new Error("Usage: node build-release.cjs <output-directory>");
}
const output = path.resolve(process.argv[2]);
if (output === __dirname) throw new Error("Use an output directory outside the source files.");

const read = (name) => fs.readFileSync(path.join(__dirname, name), "utf8");
const settings = JSON.parse(read("settings-zh-cn.json"));
const ui = JSON.parse(read("ui-zh-cn.json"));
const marker = /    const directory = [^\r\n]+;\r?\n    const readCatalog = async \(filename\) =>\r?\n      JSON\.parse\(await this\.app\.vault\.adapter\.read\([^\r\n]+\)\);\r?\n/;
const source = read("main.js").replace(/\r\n/g, "\n");
if (!marker.test(source)) throw new Error("The catalog loader changed. Update the release builder.");
const bundled = source.replace(marker, () =>
  '    const [settingsCatalog, uiCatalog] = JSON.parse(' +
  JSON.stringify(JSON.stringify([settings, ui])) + ');\n' +
  '    const readCatalog = (filename) => filename === "settings-zh-cn.json" ? settingsCatalog : uiCatalog;\n'
);

fs.mkdirSync(output, { recursive: true });
const licenseNotice = read("LICENSE").replace(/\r\n/g, "\n").trim();
fs.writeFileSync(path.join(output, "main.js"), "/*\n" + licenseNotice + "\n*/\n" + bundled);
fs.copyFileSync(path.join(__dirname, "manifest.json"), path.join(output, "manifest.json"));
