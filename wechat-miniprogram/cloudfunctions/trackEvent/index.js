const cloud = require("wx-server-sdk");
const { isSupportedEvent } = require("./events");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();
const EVENT_COLLECTION = "analytics_events";

function cleanText(value, maxLength) {
  return String(value || "").trim().slice(0, maxLength);
}

function cleanExtra(extra) {
  if (!extra || typeof extra !== "object" || Array.isArray(extra)) {
    return {};
  }

  return Object.keys(extra).slice(0, 12).reduce((result, key) => {
    const cleanKey = cleanText(key, 40);
    if (!cleanKey) return result;
    result[cleanKey] = cleanText(extra[key], 160);
    return result;
  }, {});
}

exports.main = async (event) => {
  const wxContext = cloud.getWXContext();
  const eventName = cleanText(event.event, 60);
  const page = cleanText(event.page, 80);
  const targetId = cleanText(event.targetId, 120);
  const sessionId = cleanText(event.sessionId, 80);

  if (!eventName) {
    return { ok: false, message: "Missing event name" };
  }

  if (!isSupportedEvent(eventName)) {
    return { ok: false, message: "Unsupported event" };
  }

  const addResult = await db.collection(EVENT_COLLECTION).add({
    data: {
      event: eventName,
      page,
      targetId,
      sessionId,
      extra: cleanExtra(event.extra),
      openid: wxContext.OPENID,
      appid: wxContext.APPID,
      source: "miniprogram",
      createdAt: new Date()
    }
  });

  return {
    ok: true,
    eventId: addResult._id
  };
};
