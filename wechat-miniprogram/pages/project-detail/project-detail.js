const { findProjectById } = require("../../data/projects");
const { trackEvent } = require("../../utils/analytics");

Page({
  data: {
    project: null,
    projectFound: false
  },

  onLoad(options) {
    const project = findProjectById(options && options.id);
    if (!project) {
      this.setData({ project: null, projectFound: false });
      return;
    }

    this.setData({ project, projectFound: true });
    trackEvent("view_project_detail", { page: "project-detail", targetId: project.id });
  },

  openSource() {
    if (!this.data.project) return;
    trackEvent("view_project_source", { page: "project-detail", targetId: this.data.project.id });
    wx.navigateTo({ url: `/pages/source-detail/source-detail?id=${this.data.project.id}` });
  },

  openDemo() {
    if (!this.data.project) return;
    trackEvent("tap_project_demo", { page: "project-detail", targetId: this.data.project.id });
    if (!this.data.project.demoUrl) {
      wx.showModal({
        title: "在线演示待接入",
        content: "这个项目还没有配置线上演示地址。后续后端服务部署完成后，可以在项目数据里补充 demoUrl。",
        showCancel: false
      });
      return;
    }

    wx.setClipboardData({
      data: this.data.project.demoUrl,
      success() {
        wx.showModal({
          title: "演示地址已复制",
          content: "微信小程序暂不直接打开外部网页，请在浏览器中访问演示地址。",
          showCancel: false
        });
      }
    });
  },

  discussProject() {
    if (!this.data.project) return;
    trackEvent("tap_project_contact", { page: "project-detail", targetId: this.data.project.id });
    wx.setStorageSync("contactPresetType", "项目咨询");
    wx.setStorageSync("contactPresetMessage", `我想了解「${this.data.project.title}」这个项目。`);
    wx.switchTab({ url: "/pages/contact/contact" });
  },

  onShareAppMessage() {
    const project = this.data.project;
    if (!project) {
      return {
        title: "王提多的项目经历",
        path: "/pages/works/works"
      };
    }

    trackEvent("share_project", { page: "project-detail", targetId: project.id });
    return {
      title: `${project.title} - 王提多项目经历`,
      path: `/pages/project-detail/project-detail?id=${project.id}`
    };
  },

  backToWorks() {
    wx.switchTab({ url: "/pages/works/works" });
  }
});
