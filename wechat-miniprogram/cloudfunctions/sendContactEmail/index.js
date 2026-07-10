const cloud = require("wx-server-sdk");
const nodemailer = require("nodemailer");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();
const _ = db.command;
const MESSAGE_COLLECTION = "contact_messages";

function cleanText(value, maxLength) {
  return String(value || "").trim().slice(0, maxLength);
}

function createTransporter() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    throw new Error("SMTP environment variables are not configured");
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 465),
    secure: String(process.env.SMTP_SECURE || "true") === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
}

exports.main = async (event) => {
  const wxContext = cloud.getWXContext();
  const now = new Date();
  const name = cleanText(event.name, 30);
  const contact = cleanText(event.contact, 80);
  const type = cleanText(event.type || "联系咨询", 40);
  const message = cleanText(event.message, 500);
  const to = cleanText(process.env.CONTACT_EMAIL || "2501472999@qq.com", 120);

  if (!name || !contact || !message) {
    throw new Error("Missing contact form fields");
  }

  const oneMinuteAgo = new Date(Date.now() - 60 * 1000);
  const lastSubmissions = await db
    .collection(MESSAGE_COLLECTION)
    .where({
      openid: wxContext.OPENID,
      createdAt: _.gt(oneMinuteAgo)
    })
    .limit(1)
    .get();

  if (lastSubmissions.data.length > 0) {
    return {
      ok: false,
      rateLimited: true,
      message: "提交太频繁，请稍后再试"
    };
  }

  const addResult = await db.collection(MESSAGE_COLLECTION).add({
    data: {
      openid: wxContext.OPENID,
      appid: wxContext.APPID,
      source: "miniprogram",
      name,
      contact,
      type,
      message,
      emailTo: to,
      emailSent: false,
      emailError: "",
      createdAt: now,
      updatedAt: now
    }
  });

  const messageId = addResult._id;
  let emailSent = false;
  let emailError = "";

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject: `小程序简历留言：${type}`,
      text: [
        `称呼：${name}`,
        `联系方式：${contact}`,
        `沟通类型：${type}`,
        "",
        "留言内容：",
        message
      ].join("\n")
    });

    emailSent = true;
  } catch (error) {
    emailError = error && error.message ? error.message : String(error);
  }

  await db.collection(MESSAGE_COLLECTION).doc(messageId).update({
    data: {
      emailSent,
      emailError,
      updatedAt: new Date()
    }
  });

  return {
    ok: true,
    messageId,
    emailSent,
    emailError: emailError ? "邮件发送失败，但留言已保存" : ""
  };
};
