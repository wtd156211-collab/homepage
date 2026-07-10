const { CONTACT_EMAIL, CONTACT_QR_IMAGE, SHARE_TITLE, SHARE_PATH } = require("../../config/profile");
const { trackEvent } = require("../../utils/analytics");

Page({
  data: {
    CONTACT_QR_IMAGE,
    contactEmail: CONTACT_EMAIL,
    typeOptions: ["Java 后端实习机会", "全栈开发沟通", "项目合作", "项目咨询", "内推/面试沟通", "其他"],
    customTypeVisible: false,
    customType: "",
    form: {
      name: "",
      contact: "",
      type: "Java 后端实习机会",
      message: ""
    },
    channels: [
      { label: "电话", value: "17739133271", icon: "电" },
      { label: "邮箱", value: "2501472999@qq.com", icon: "邮" },
      { label: "QQ", value: "2501472999", icon: "Q" },
      { label: "求职", value: "Java 工程师实习", icon: "岗" }
    ],
    social: ["Java", "Spring", "MySQL", "Redis"]
  },

  onShow() {
    trackEvent("view_contact", { page: "contact" });

    const presetType = wx.getStorageSync("contactPresetType");
    const presetMessage = wx.getStorageSync("contactPresetMessage");

    if (presetType || presetMessage) {
      this.setData({
        "form.type": presetType || this.data.form.type,
        "form.message": presetMessage || this.data.form.message,
        customTypeVisible: presetType === "其他"
      });
      wx.removeStorageSync("contactPresetType");
      wx.removeStorageSync("contactPresetMessage");
    }
  },

  copyValue(event) {
    wx.setClipboardData({
      data: event.currentTarget.dataset.value,
      success() {
        wx.showToast({ title: "已复制", icon: "success" });
      }
    });
  },

  updateForm(event) {
    const field = event.currentTarget.dataset.field;
    this.setData({
      [`form.${field}`]: event.detail.value
    });
  },

  selectType(event) {
    const value = event.currentTarget.dataset.value;
    this.setData({
      "form.type": value,
      customTypeVisible: value === "其他"
    });
  },

  updateCustomType(event) {
    const value = event.detail.value;
    this.setData({
      customType: value,
      "form.type": value.trim() ? value : "其他"
    });
  },

  isValidContact(value) {
    const text = value.trim();
    const phonePattern = /^1[3-9]\d{9}$/;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const wechatPattern = /^[A-Za-z0-9_-]{5,40}$/;

    return phonePattern.test(text) || emailPattern.test(text) || wechatPattern.test(text);
  },

  validateForm(form) {
    const name = form.name.trim();
    const contact = form.contact.trim();
    const type = form.type.trim();
    const message = form.message.trim();

    if (!name || !contact || !type || !message) {
      return "请补全留言信息";
    }

    if (name.length > 30) {
      return "称呼请控制在 30 个字以内";
    }

    if (!this.isValidContact(contact)) {
      return "请填写有效的邮箱、手机号或微信号";
    }

    if (message.length < 8) {
      return "留言内容请至少填写 8 个字";
    }

    if (message.length > 500) {
      return "留言内容请控制在 500 个字以内";
    }

    return "";
  },

  submitProposal() {
    const form = this.data.form;
    const validationMessage = this.validateForm(form);

    if (validationMessage) {
      wx.showToast({ title: validationMessage, icon: "none" });
      return;
    }

    wx.showLoading({ title: "提交中" });
    wx.cloud.callFunction({
      name: "sendContactEmail",
      data: {
        name: form.name.trim(),
        contact: form.contact.trim(),
        type: form.type.trim(),
        message: form.message.trim()
      },
      success(res) {
        const result = res.result || {};

        if (result.rateLimited) {
          wx.showToast({
            title: result.message || "提交太频繁，请稍后再试",
            icon: "none"
          });
          return;
        }

        wx.navigateTo({
          url: `/pages/message-success/message-success?emailSent=${result.emailSent ? "1" : "0"}`
        });
        trackEvent("submit_message", {
          page: "contact",
          targetId: result.messageId || "",
          extra: { emailSent: result.emailSent ? "1" : "0", type: form.type.trim() }
        });
      },
      fail() {
        wx.showModal({
          title: "提交失败",
          content: "云函数或留言数据库暂未配置完成，请先复制邮箱直接联系。",
          showCancel: false
        });
      },
      complete() {
        wx.hideLoading();
      }
    });
  },

  onShareAppMessage() {
    return {
      title: SHARE_TITLE,
      path: SHARE_PATH
    };
  }
});
