const SESSION_STORAGE_KEY = "resume_analytics_session";
const SESSION_TIMEOUT_MS = 30 * 60 * 1000;
const MAX_VIEW_KEYS = 80;

let fallbackSession = null;

function createSession(now) {
  return {
    id: `${now}-${Math.random().toString(36).slice(2, 10)}`,
    lastActiveAt: now,
    viewKeys: []
  };
}

function readStoredSession() {
  try {
    return wx.getStorageSync(SESSION_STORAGE_KEY);
  } catch (error) {
    return fallbackSession;
  }
}

function saveSession(session) {
  fallbackSession = session;
  try {
    wx.setStorageSync(SESSION_STORAGE_KEY, session);
  } catch (error) {
    // In-memory state still keeps analytics non-blocking when storage is unavailable.
  }
}

function getActiveSession(now) {
  const stored = readStoredSession();
  const isValid = stored
    && stored.id
    && Number.isFinite(stored.lastActiveAt)
    && now >= stored.lastActiveAt
    && now - stored.lastActiveAt <= SESSION_TIMEOUT_MS;

  return isValid
    ? { ...stored, viewKeys: Array.isArray(stored.viewKeys) ? stored.viewKeys : [] }
    : createSession(now);
}

function trackEvent(event, options = {}) {
  if (!event || typeof wx === "undefined" || !wx.cloud || !wx.cloud.callFunction) {
    return;
  }

  const now = Date.now();
  const session = getActiveSession(now);
  const page = options.page || "";
  const targetId = options.targetId || "";
  const isViewEvent = event.startsWith("view_");
  const viewKey = `${event}|${page}|${targetId}`;

  if (isViewEvent && session.viewKeys.includes(viewKey)) {
    session.lastActiveAt = now;
    saveSession(session);
    return;
  }

  if (isViewEvent) {
    session.viewKeys = session.viewKeys.concat(viewKey).slice(-MAX_VIEW_KEYS);
  }
  session.lastActiveAt = now;
  saveSession(session);

  wx.cloud.callFunction({
    name: "trackEvent",
    data: {
      event,
      page,
      targetId,
      sessionId: session.id,
      extra: options.extra || {}
    },
    fail() {
      // Analytics must never block the resume browsing flow.
    }
  });
}

module.exports = {
  trackEvent
};
