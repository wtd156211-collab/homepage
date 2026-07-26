import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const root = process.cwd();
const require = createRequire(import.meta.url);
const failures = [];

function assert(condition, message) {
  if (!condition) failures.push(message);
}

const search = require(path.join(root, "wechat-miniprogram/utils/search.js"));
const analytics = require(path.join(root, "wechat-miniprogram/utils/analytics.js"));
const projectData = require(path.join(root, "wechat-miniprogram/data/projects.js"));
const { CONTACT_QR_IMAGE } = require(path.join(root, "wechat-miniprogram/config/profile.js"));

const trackedEvents = [];
const analyticsStorage = new Map();
global.wx = {
  getStorageSync(key) {
    return analyticsStorage.get(key);
  },
  setStorageSync(key, value) {
    analyticsStorage.set(key, value);
  },
  cloud: {
    callFunction(payload) {
      trackedEvents.push(payload);
      if (payload.success) payload.success({ result: { ok: true } });
    }
  }
};

analytics.trackEvent("view_resume", {
  page: "resume",
  targetId: "resume_pdf",
  extra: { source: "functional-check" }
});
analytics.trackEvent("view_resume", {
  page: "resume",
  targetId: "resume_pdf",
  extra: { source: "functional-check" }
});

assert(trackedEvents.length === 1, "trackEvent should de-duplicate the same view within one session");
assert(trackedEvents[0].name === "trackEvent", "trackEvent should use the trackEvent cloud function");
assert(trackedEvents[0].data.event === "view_resume", "trackEvent should pass event name");
assert(trackedEvents[0].data.page === "resume", "trackEvent should pass page name");
assert(trackedEvents[0].data.targetId === "resume_pdf", "trackEvent should pass target id");
assert(trackedEvents[0].data.extra.source === "functional-check", "trackEvent should pass extra metadata");
assert(trackedEvents[0].data.sessionId, "trackEvent should attach a session id");

analytics.trackEvent("share_resume", { page: "resume", targetId: "native_share" });
analytics.trackEvent("share_resume", { page: "resume", targetId: "native_share" });
assert(trackedEvents.length === 3, "trackEvent should not de-duplicate action events");
assert(
  trackedEvents.every((payload) => payload.data.sessionId === trackedEvents[0].data.sessionId),
  "trackEvent should keep the same session id for active events"
);

const eventAllowlistPath = path.join(root, "wechat-miniprogram/cloudfunctions/trackEvent/events.js");
assert(fs.existsSync(eventAllowlistPath), "trackEvent cloud function should define an event allowlist module");
if (fs.existsSync(eventAllowlistPath)) {
  const { isSupportedEvent } = require(eventAllowlistPath);
  ["share_project", "view_share_poster", "copy_share_contact", "save_share_poster"].forEach((event) => {
    assert(isSupportedEvent(event), `event allowlist should support ${event}`);
  });
  assert(!isSupportedEvent("arbitrary_event"), "event allowlist should reject unknown events");
}

const projects = [
  { title: "云岚到家家政服务平台", desc: "搜索 支付 订单", role: "Java 后端开发", chips: ["Redis"] },
  { title: "九州养老系统", desc: "后台管理", role: "全栈开发", chips: ["Vue3"] },
  { title: "竞赛与奖状信息管理系统", desc: "OCR LLM 小程序", role: "后端 / 小程序开发", chips: ["AI"] }
];

assert(search.filterProjects(projects, "养老", "全部").length === 1, "project text search should match title");
assert(search.filterProjects(projects, "", "Java 后端").length === 1, "project filter should match Java backend");
assert(search.filterProjects(projects, "", "小程序").length === 1, "project filter should match mini program");
assert(search.filterProjects(projects, "redis", "全部").length === 1, "project search should match chips case-insensitively");

const articles = [
  { title: "订单搜索复盘", excerpt: "接口 联调", tags: ["搜索", "后端"] },
  { title: "Redis 缓存", excerpt: "高并发", tags: ["缓存"] },
  { title: "OCR 信息抽取", excerpt: "大模型", tags: ["AI"] }
];

assert(search.filterArticles(articles, "redis", "全部").length === 1, "article text search should match title");
assert(search.filterArticles(articles, "", "缓存").length === 1, "article filter should match tag");
assert(search.filterArticles(articles, "接口", "后端").length === 1, "article search and filter should combine");

const homeJs = fs.readFileSync(path.join(root, "wechat-miniprogram/pages/home/home.js"), "utf8");
const homeWxml = fs.readFileSync(path.join(root, "wechat-miniprogram/pages/home/home.wxml"), "utf8");
assert(homeJs.includes("matchScores"), "home page should define job match score data");
assert(homeJs.includes("targetRoles"), "home page should define target roles");
assert(homeJs.includes("trackEvent(\"view_home\""), "home page should track home views");
assert(homeJs.includes("trackEvent(\"tap_project_card\""), "home page should track project card taps");
assert(homeWxml.includes("岗位匹配看板"), "home page should present a job match dashboard");
assert(homeWxml.includes("查看完整简历") && homeWxml.includes("查看项目经历") && homeWxml.includes("联系我"), "home page should expose three primary conversion actions");

const worksJs = fs.readFileSync(path.join(root, "wechat-miniprogram/pages/works/works.js"), "utf8");
const worksWxml = fs.readFileSync(path.join(root, "wechat-miniprogram/pages/works/works.wxml"), "utf8");
assert(worksJs.includes("reportSections"), "works page should define technical report sections");
assert(worksJs.includes("filterCounts"), "works page should calculate filter counts");
assert(worksJs.includes("trackEvent(\"view_works\""), "works page should track works views");
assert(worksJs.includes("trackEvent(\"search_project\""), "works page should track project searches");
assert(worksJs.includes("trackEvent(\"tap_project_card\""), "works page should track project card taps");
assert(worksJs.includes("SEARCH_TRACK_DELAY = 500"), "works page should debounce keyword analytics for 500ms");
assert(worksJs.includes("clearTimeout(this.searchTrackTimer)"), "works page should replace pending keyword analytics");
assert(worksJs.includes("this.searchTrackTimer = setTimeout"), "works page should schedule keyword analytics");
assert(worksJs.includes("onUnload()"), "works page should clean up its keyword analytics timer");
assert(worksWxml.includes("技术报告") || worksWxml.includes("问题"), "works page should present projects as technical reports");
assert(worksWxml.includes("清空"), "works page should provide a clear-search control");

const resumeJs = fs.readFileSync(path.join(root, "wechat-miniprogram/pages/resume/resume.js"), "utf8");
assert(resumeJs.includes("downloadResume"), "resume page should call downloadResume");
assert(resumeJs.includes("onShareAppMessage"), "resume page should implement share link");
assert(resumeJs.includes("trackEvent(\"view_resume\""), "resume page should track resume views");
assert(resumeJs.includes("trackEvent(\"download_resume\""), "resume page should track resume downloads");
const resumeWxml = fs.readFileSync(path.join(root, "wechat-miniprogram/pages/resume/resume.wxml"), "utf8");
assert(resumeWxml.includes('open-type="share"'), "resume page should expose native share button");

const contactJs = fs.readFileSync(path.join(root, "wechat-miniprogram/pages/contact/contact.js"), "utf8");
const contactWxml = fs.readFileSync(path.join(root, "wechat-miniprogram/pages/contact/contact.wxml"), "utf8");
assert(contactJs.includes("wx.cloud.callFunction"), "contact form should call cloud function");
assert(contactWxml.includes("bindinput=\"updateForm\""), "contact inputs should bind form state");
assert(contactWxml.includes("CONTACT_QR_IMAGE") || contactJs.includes("CONTACT_QR_IMAGE"), "contact QR should be fixed by config");
assert(contactJs.includes("isValidContact"), "contact form should validate contact format");
assert(contactJs.includes("trackEvent(\"view_contact\""), "contact page should track contact page views");
assert(contactJs.includes("trackEvent(\"submit_message\""), "contact form should track successful message submissions");
assert(!contactJs.includes("to: this.data.contactEmail"), "contact form should not control the email recipient");
assert(contactWxml.includes("仅用于岗位沟通") || contactWxml.includes("privacy-note"), "contact page should show privacy notice");

const projectDetailJs = fs.readFileSync(path.join(root, "wechat-miniprogram/pages/project-detail/project-detail.js"), "utf8");
const projectDetailWxml = fs.readFileSync(path.join(root, "wechat-miniprogram/pages/project-detail/project-detail.wxml"), "utf8");
assert(projectDetailJs.includes("trackEvent(\"view_project_detail\""), "project detail page should track real detail views");
assert(projectDetailJs.includes("onShareAppMessage"), "project detail page should implement native sharing");
assert(projectDetailJs.includes("trackEvent(\"share_project\""), "project detail page should track project sharing");
assert(projectDetailWxml.includes('open-type="share"'), "project detail page should expose a native share button");
assert(projectDetailWxml.includes('wx:if="{{project.demoUrl}}"'), "project detail page should hide unavailable demos");
assert(typeof projectData.findProjectById === "function", "project data should expose strict project lookup");
if (typeof projectData.findProjectById === "function") {
  assert(projectData.findProjectById("yunlan").id === "yunlan", "strict project lookup should return valid projects");
  assert(projectData.findProjectById("missing") === null, "strict project lookup should return null for unknown ids");
}
assert(projectDetailJs.includes("findProjectById"), "project detail should use strict project lookup");
assert(projectDetailJs.includes("projectFound"), "project detail should expose missing-project state");
assert(projectDetailWxml.includes("项目不存在"), "project detail should render a missing-project message");

const sourceDetailJs = fs.readFileSync(path.join(root, "wechat-miniprogram/pages/source-detail/source-detail.js"), "utf8");
const sourceDetailWxml = fs.readFileSync(path.join(root, "wechat-miniprogram/pages/source-detail/source-detail.wxml"), "utf8");
assert(sourceDetailJs.includes("findProjectById"), "source detail should use strict project lookup");
assert(sourceDetailJs.includes("projectFound"), "source detail should expose missing-project state");
assert(sourceDetailWxml.includes("项目不存在"), "source detail should render a missing-project message");

const sharePosterJs = fs.readFileSync(path.join(root, "wechat-miniprogram/pages/share-poster/share-poster.js"), "utf8");
assert(sharePosterJs.includes("../../utils/analytics"), "share poster should use the analytics utility");
assert(sharePosterJs.includes("trackEvent(\"view_share_poster\""), "share poster should track poster views");
assert(sharePosterJs.includes("trackEvent(\"copy_share_contact\""), "share poster should track contact copies");
assert(sharePosterJs.includes("trackEvent(\"save_share_poster\""), "share poster should track successful saves");
assert(sharePosterJs.includes("trackEvent(\"share_resume\""), "share poster should track native resume sharing");
assert(sharePosterJs.includes("CONTACT_QR_IMAGE"), "share poster should use the configured QR image path");
assert(sharePosterJs.includes("posterImagePath"), "share poster should preview the generated canvas image");
assert(sharePosterJs.includes("refreshPoster"), "share poster should regenerate the preview after profile changes");
assert(sharePosterJs.includes("ensurePhotoAlbumPermission"), "share poster should check album permission before saving");
assert(sharePosterJs.includes("wx.openSetting"), "share poster should offer settings after album permission denial");
assert(!sharePosterJs.includes('getImagePath("/assets/stitch/contact-qr.jpg").catch(() => "")'), "share poster should not silently discard QR loading errors");
assert(sharePosterJs.includes("ctx.drawImage(CONTACT_QR_IMAGE, 90, 904, 160, 160)"), "share poster should draw the packaged QR image directly on canvas");
assert(!sharePosterJs.includes('getImagePath(CONTACT_QR_IMAGE, "二维码")'), "share poster should not convert the packaged QR image through getImageInfo");
assert(fs.existsSync(path.join(root, "wechat-miniprogram", CONTACT_QR_IMAGE)), "share poster QR image should exist in the code package");

const sharePosterWxml = fs.readFileSync(path.join(root, "wechat-miniprogram/pages/share-poster/share-poster.wxml"), "utf8");
assert(sharePosterWxml.includes('src="{{posterImagePath}}"'), "share poster should display the generated image as its preview");
assert(!sharePosterWxml.includes('class="poster-qr"'), "share poster should not maintain a second QR preview layout");

const projectConfig = JSON.parse(fs.readFileSync(path.join(root, "wechat-miniprogram/project.config.json"), "utf8"));
assert(projectConfig.cloudfunctionRoot === "cloudfunctions/", "project should use cloudfunctionRoot");
const appJs = fs.readFileSync(path.join(root, "wechat-miniprogram/app.js"), "utf8");
assert(appJs.includes("wx.cloud.init"), "app should initialize wx cloud");
const cloudFn = path.join(root, "wechat-miniprogram/cloudfunctions/sendContactEmail/index.js");
assert(fs.existsSync(cloudFn), "sendContactEmail cloud function should exist");
const cloudFnText = fs.readFileSync(cloudFn, "utf8");
assert(cloudFnText.includes("contact_messages"), "cloud function should write contact_messages collection");
assert(cloudFnText.includes("emailSent"), "cloud function should persist email sent status");
assert(cloudFnText.includes("emailError"), "cloud function should persist email error");
assert(cloudFnText.includes("lastSubmissions"), "cloud function should rate limit recent submissions");
assert(!cloudFnText.includes("event.to"), "contact cloud function should not accept a client-controlled recipient");
assert(
  cloudFnText.includes('process.env.CONTACT_EMAIL || "2501472999@qq.com"'),
  "contact cloud function should use the configured fixed recipient"
);
const trackEventCloudFn = path.join(root, "wechat-miniprogram/cloudfunctions/trackEvent/index.js");
assert(fs.existsSync(trackEventCloudFn), "trackEvent cloud function should exist");
const trackEventCloudFnText = fs.readFileSync(trackEventCloudFn, "utf8");
assert(trackEventCloudFnText.includes("analytics_events"), "trackEvent cloud function should write analytics_events collection");
assert(trackEventCloudFnText.includes("event"), "trackEvent cloud function should persist event name");
assert(trackEventCloudFnText.includes("page"), "trackEvent cloud function should persist page name");
assert(trackEventCloudFnText.includes("targetId"), "trackEvent cloud function should persist target id");
const profileConfig = fs.readFileSync(path.join(root, "wechat-miniprogram/config/profile.js"), "utf8");
assert(profileConfig.includes("CLOUD_ENV_ID"), "profile config should expose cloud env id");

const resumeUtil = fs.readFileSync(path.join(root, "wechat-miniprogram/utils/resume.js"), "utf8");
assert(resumeUtil.includes("openDocument") && resumeUtil.includes("打开失败"), "resume download should provide open failure feedback");
assert(resumeUtil.includes("writeFile") && resumeUtil.includes("resumePdfBase64"), "resume download should write bundled pdf from base64");
assert(fs.existsSync(path.join(root, "wechat-miniprogram/data/resume-pdf-base64.js")), "resume pdf base64 bundle should exist");

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("mini program functional checks passed");
