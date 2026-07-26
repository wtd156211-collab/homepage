import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const miniRoot = path.join(root, "wechat-miniprogram");
const appJsonPath = path.join(miniRoot, "app.json");
const appJson = JSON.parse(fs.readFileSync(appJsonPath, "utf8"));

const requiredPages = [
  "pages/article-detail/article-detail",
  "pages/certificates/certificates",
  "pages/message-success/message-success",
  "pages/share-poster/share-poster",
  "pages/skills/skills",
  "pages/about/about"
];

const requiredFiles = [".js", ".json", ".wxml", ".wxss"];
const failures = [];

for (const page of requiredPages) {
  if (!appJson.pages.includes(page)) {
    failures.push(`app.json missing page: ${page}`);
  }

  const pageBase = path.join(miniRoot, page);
  for (const ext of requiredFiles) {
    if (!fs.existsSync(`${pageBase}${ext}`)) {
      failures.push(`missing file: ${page}${ext}`);
    }
  }
}

const experienceJs = fs.readFileSync(path.join(miniRoot, "pages/experience/experience.js"), "utf8");
if (!experienceJs.includes("/pages/article-detail/article-detail")) {
  failures.push("experience page does not navigate to article detail");
}

const contactJs = fs.readFileSync(path.join(miniRoot, "pages/contact/contact.js"), "utf8");
if (!contactJs.includes("/pages/message-success/message-success")) {
  failures.push("contact page does not navigate to message success");
}

const resumeWxml = fs.readFileSync(path.join(miniRoot, "pages/resume/resume.wxml"), "utf8");
const resumeJs = fs.readFileSync(path.join(miniRoot, "pages/resume/resume.js"), "utf8");
if (!resumeWxml.includes("certificates") && !resumeJs.includes("/pages/certificates/certificates")) {
  failures.push("resume page does not expose certificates entry");
}

if (!resumeJs.includes("/pages/share-poster/share-poster")) {
  failures.push("resume share action does not navigate to share poster");
}

const homeJs = fs.readFileSync(path.join(miniRoot, "pages/home/home.js"), "utf8");
if (!homeJs.includes("/pages/skills/skills")) {
  failures.push("home page does not expose skills map entry");
}
if (!homeJs.includes("/pages/about/about")) {
  failures.push("home page does not expose about entry");
}

const avatarUtilPath = path.join(miniRoot, "utils/avatar.js");
if (!fs.existsSync(avatarUtilPath)) {
  failures.push("missing avatar upload utility");
} else {
  const avatarUtil = fs.readFileSync(avatarUtilPath, "utf8");
  for (const token of ["wx.chooseMedia", "wx.saveFile", "wx.removeSavedFile", "wx.setStorageSync", "profileAvatarPath"]) {
    if (!avatarUtil.includes(token)) {
      failures.push(`avatar utility missing ${token}`);
    }
  }
}

for (const page of ["home", "resume", "about", "share-poster"]) {
  const pageDir = page === "share-poster" ? "share-poster" : page;
  const pageJs = fs.readFileSync(path.join(miniRoot, `pages/${pageDir}/${pageDir}.js`), "utf8");
  const pageWxml = fs.readFileSync(path.join(miniRoot, `pages/${pageDir}/${pageDir}.wxml`), "utf8");
  const exposesAvatarEditor = page === "share-poster"
    ? pageJs.includes("chooseAvatar") && pageWxml.includes("bindtap=\"chooseAvatar\"") && pageJs.includes("avatarUrl")
    : pageJs.includes("chooseAvatar") && pageWxml.includes("bindtap=\"chooseAvatar\"") && pageWxml.includes("{{avatarUrl}}");
  if (!exposesAvatarEditor) {
    failures.push(`${pageDir} page does not expose uploadable avatar`);
  }
}

const styleFiles = fs.readdirSync(path.join(miniRoot, "pages"), { recursive: true })
  .filter((file) => String(file).endsWith(".wxss"))
  .map((file) => path.join(miniRoot, "pages", file));
styleFiles.push(path.join(miniRoot, "app.wxss"));
const styleText = styleFiles.map((file) => fs.readFileSync(file, "utf8")).join("\n").toLowerCase();
for (const warmColor of ["#a66a3f", "#6f4428", "#fffaf2", "#f7f2ea", "#efe7dc", "#e4d8c8", "#3a506b", "166, 106, 63", "69, 48, 31", "58, 80, 107"]) {
  if (styleText.includes(warmColor)) {
    failures.push(`non-monochrome theme color remains: ${warmColor}`);
  }
}
for (const requiredColor of ["#111111", "#ffffff", "#ededed"]) {
  if (!styleText.includes(requiredColor)) {
    failures.push(`monochrome theme color missing: ${requiredColor}`);
  }
}

if (String(appJson.tabBar?.selectedColor).toLowerCase() !== "#111111") {
  failures.push("tabBar selectedColor must be #111111");
}
if (String(appJson.tabBar?.color).toLowerCase() !== "#7a7a7a") {
  failures.push("tabBar color must be #7A7A7A");
}
if (String(appJson.tabBar?.backgroundColor).toLowerCase() !== "#ffffff") {
  failures.push("tabBar backgroundColor must be #FFFFFF");
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("mini program page wiring checks passed");
