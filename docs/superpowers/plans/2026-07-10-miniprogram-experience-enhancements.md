# Mini Program Experience Enhancements Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Improve the experience-build mini program with reliable sharing, cleaner analytics, safer contact email delivery, and explicit invalid-project handling.

**Architecture:** Keep the existing CommonJS mini program structure. Put client session and view de-duplication in `utils/analytics.js`, keep the server event allowlist inside the `trackEvent` cloud function package, and extend existing pages without adding a new dashboard or backend service.

**Tech Stack:** WeChat Mini Program JavaScript/WXML/WXSS, WeChat Cloud Functions, Node.js assertion scripts.

## Global Constraints

- Keep the embedded Base64 resume PDF unchanged; do not switch to cloud storage.
- Do not generate or replace the mini program code in this phase.
- Do not replace repository URLs, demo URLs, project screenshots, or other external content.
- Analytics failures must never block browsing, sharing, saving, or contact submission.
- Follow existing CommonJS modules and existing page styling.
- Do not add new runtime dependencies.

---

### Task 1: Analytics Session, View De-duplication, and Event Allowlist

**Files:**
- Create: `wechat-miniprogram/cloudfunctions/trackEvent/events.js`
- Modify: `wechat-miniprogram/utils/analytics.js`
- Modify: `wechat-miniprogram/cloudfunctions/trackEvent/index.js`
- Test: `scripts/check-miniprogram-functional.mjs`

**Interfaces:**
- Produces: `trackEvent(event, options)` with automatic `sessionId` attachment and same-session `view_*` de-duplication.
- Produces: `isSupportedEvent(event): boolean` and `SUPPORTED_EVENTS: string[]` inside the cloud function package.
- Stores: `analytics_events.sessionId` as a sanitized string up to 80 characters.

- [ ] **Step 1: Write the failing analytics tests**

Extend the fake `wx` object with in-memory `getStorageSync` and `setStorageSync`. Call `view_resume` twice and assert one cloud call; call `share_resume` twice and assert two cloud calls; assert every payload contains a non-empty `sessionId`. Require `cloudfunctions/trackEvent/events.js` and assert `share_project`, `view_share_poster`, `copy_share_contact`, and `save_share_poster` are supported while `arbitrary_event` is rejected.

- [ ] **Step 2: Run the functional check and verify RED**

Run: `node scripts/check-miniprogram-functional.mjs`

Expected: FAIL because storage-backed de-duplication, `sessionId`, and `events.js` do not exist.

- [ ] **Step 3: Implement the client analytics session**

Use one storage record named `resume_analytics_session`:

```js
{
  id: "<timestamp>-<random>",
  lastActiveAt: 1720000000000,
  viewKeys: ["view_resume|resume|"]
}
```

Create a new session after 30 minutes of inactivity. Build each view key from event, page, and target ID. Skip a `view_*` event when the key already exists in the current session. Always update `lastActiveAt`; cap `viewKeys` at 80 entries. Include `sessionId` in the cloud function payload and keep the existing silent `fail()` handler.

- [ ] **Step 4: Implement and consume the cloud event allowlist**

Create `events.js` with the complete current event set:

```js
const SUPPORTED_EVENTS = [
  "view_home", "tap_home_resume", "tap_home_works", "tap_home_contact",
  "tap_project_card", "view_works", "search_project", "view_resume",
  "download_resume", "share_resume", "view_project_detail",
  "view_project_source", "tap_project_demo", "tap_project_contact",
  "share_project", "view_contact", "submit_message", "view_share_poster",
  "copy_share_contact", "save_share_poster"
];

function isSupportedEvent(event) {
  return SUPPORTED_EVENTS.includes(event);
}

module.exports = { SUPPORTED_EVENTS, isSupportedEvent };
```

In the cloud function, reject unsupported names before writing and persist sanitized `sessionId`.

- [ ] **Step 5: Run the functional check and verify GREEN**

Run: `node scripts/check-miniprogram-functional.mjs`

Expected: `mini program functional checks passed`.

---

### Task 2: Project and Poster Sharing

**Files:**
- Modify: `wechat-miniprogram/pages/project-detail/project-detail.js`
- Modify: `wechat-miniprogram/pages/project-detail/project-detail.wxml`
- Modify: `wechat-miniprogram/pages/project-detail/project-detail.wxss`
- Modify: `wechat-miniprogram/pages/share-poster/share-poster.js`
- Test: `scripts/check-miniprogram-functional.mjs`

**Interfaces:**
- Produces: project share path `/pages/project-detail/project-detail?id=<projectId>`.
- Produces: poster events `view_share_poster`, `copy_share_contact`, `save_share_poster`, and native `share_resume`.

- [ ] **Step 1: Write the failing share checks**

Assert project detail contains `onShareAppMessage`, `trackEvent("share_project"`, an `open-type="share"` button, and conditional demo rendering using `wx:if="{{project.demoUrl}}"`. Assert the poster page imports analytics and records all four poster events.

- [ ] **Step 2: Run the functional check and verify RED**

Run: `node scripts/check-miniprogram-functional.mjs`

Expected: FAIL with missing project share and poster event messages.

- [ ] **Step 3: Implement project sharing and effective actions**

Add a native share button to the fixed action row. Return the current project title and ID path from `onShareAppMessage`; record `share_project`. Render the demo action only when `project.demoUrl` is non-empty. Keep source and contact actions unchanged.

- [ ] **Step 4: Implement poster analytics**

Record poster view once per session in `onShow`, copy intent before `wx.setClipboardData`, successful album save inside `saveImage`, and native resume share inside `onShareAppMessage`.

- [ ] **Step 5: Run the functional check and verify GREEN**

Run: `node scripts/check-miniprogram-functional.mjs`

Expected: `mini program functional checks passed`.

---

### Task 3: Fixed Contact Email Recipient

**Files:**
- Modify: `wechat-miniprogram/pages/contact/contact.js`
- Modify: `wechat-miniprogram/cloudfunctions/sendContactEmail/index.js`
- Test: `scripts/check-miniprogram-functional.mjs`

**Interfaces:**
- Consumes: `process.env.CONTACT_EMAIL` on the server.
- Produces: no client-controlled `to` field in the `sendContactEmail` request.

- [ ] **Step 1: Write the failing recipient security checks**

Assert the contact page call payload does not contain `to: this.data.contactEmail`. Assert the cloud function defines the recipient as `process.env.CONTACT_EMAIL || "2501472999@qq.com"` and does not reference `event.to`.

- [ ] **Step 2: Run the functional check and verify RED**

Run: `node scripts/check-miniprogram-functional.mjs`

Expected: FAIL because the current client sends `to` and the function accepts `event.to`.

- [ ] **Step 3: Remove the client-controlled recipient**

Remove `to` from the page call data. In the cloud function, set:

```js
const to = cleanText(process.env.CONTACT_EMAIL || "2501472999@qq.com", 120);
```

Keep database persistence, one-minute rate limiting, and email failure storage unchanged.

- [ ] **Step 4: Run the functional check and verify GREEN**

Run: `node scripts/check-miniprogram-functional.mjs`

Expected: `mini program functional checks passed`.

---

### Task 4: Strict Project Lookup and Missing State

**Files:**
- Modify: `wechat-miniprogram/data/projects.js`
- Modify: `wechat-miniprogram/pages/project-detail/project-detail.js`
- Modify: `wechat-miniprogram/pages/project-detail/project-detail.wxml`
- Modify: `wechat-miniprogram/pages/project-detail/project-detail.wxss`
- Modify: `wechat-miniprogram/pages/source-detail/source-detail.js`
- Modify: `wechat-miniprogram/pages/source-detail/source-detail.wxml`
- Modify: `wechat-miniprogram/pages/source-detail/source-detail.wxss`
- Test: `scripts/check-miniprogram-functional.mjs`

**Interfaces:**
- Produces: `findProjectById(id)` returning a project or `null`.
- Keeps: existing `getProjectById(id)` fallback behavior for untouched consumers.
- Produces: `projectFound: boolean` page state and `backToWorks()` navigation.

- [ ] **Step 1: Write the failing strict lookup checks**

Require project data and assert `findProjectById("yunlan").id === "yunlan"` and `findProjectById("missing") === null`. Assert both detail pages use `findProjectById`, expose `projectFound`, and render the text `项目不存在`.

- [ ] **Step 2: Run the functional check and verify RED**

Run: `node scripts/check-miniprogram-functional.mjs`

Expected: FAIL because `findProjectById` and missing-state markup do not exist.

- [ ] **Step 3: Add strict lookup without breaking existing callers**

Implement:

```js
function findProjectById(id) {
  return getProjects().find((project) => project.id === id) || null;
}

function getProjectById(id) {
  return findProjectById(id) || getProjects()[0];
}
```

Export both functions.

- [ ] **Step 4: Implement missing states**

Both pages initialize `projectFound: false`. On valid lookup, set the project and track the normal view. On invalid lookup, keep actions hidden and render an unframed empty state with a button that switches to `/pages/works/works`.

- [ ] **Step 5: Run the functional and page checks**

Run: `node scripts/check-miniprogram-functional.mjs`

Expected: `mini program functional checks passed`.

Run: `node scripts/check-miniprogram-pages.mjs`

Expected: `mini program page wiring checks passed`.

---

### Task 5: Debounced Project Keyword Analytics and Final Verification

**Files:**
- Modify: `wechat-miniprogram/pages/works/works.js`
- Test: `scripts/check-miniprogram-functional.mjs`

**Interfaces:**
- Produces: one `search_project` keyword event after 500ms of stable non-empty input.
- Keeps: immediate visual filtering and immediate filter-chip analytics.

- [ ] **Step 1: Write the failing debounce check**

Assert the works page defines a 500ms timer, clears the previous timer before scheduling, records only trimmed non-empty keywords, and clears the timer in `onUnload`.

- [ ] **Step 2: Run the functional check and verify RED**

Run: `node scripts/check-miniprogram-functional.mjs`

Expected: FAIL because keyword events are currently sent on every input event.

- [ ] **Step 3: Implement the 500ms debounce**

Keep `setData` and `applySearch` immediate. Move only keyword analytics into a timer stored on the page instance. Clear it before scheduling and in `onUnload`; do not send an event for an empty keyword.

- [ ] **Step 4: Run all automated checks**

Run: `node scripts/check-miniprogram-functional.mjs`

Expected: `mini program functional checks passed`.

Run: `node scripts/check-miniprogram-pages.mjs`

Expected: `mini program page wiring checks passed`.

- [ ] **Step 5: Review the final diff against the design**

Confirm no changes were made to `wechat-miniprogram/utils/resume.js`, `wechat-miniprogram/data/resume-pdf-base64.js`, the current QR image, or external project content. Confirm only files in this plan plus the test script changed.
