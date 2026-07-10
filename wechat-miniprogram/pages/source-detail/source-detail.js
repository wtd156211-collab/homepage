const { findProjectById } = require("../../data/projects");

Page({
  data: {
    project: null,
    projectFound: false
  },

  onLoad(options) {
    const project = findProjectById(options && options.id);
    this.setData({
      project,
      projectFound: Boolean(project)
    });
  },

  copyRepo() {
    if (!this.data.project) return;
    wx.setClipboardData({
      data: this.data.project.sourceUrl,
      success() {
        wx.showModal({
          title: "源码链接已复制",
          content: "微信小程序不能直接打开未配置的 GitHub 外链。链接已复制，可以在浏览器或 Git 客户端中打开。后续配置 web-view 业务域名后，可升级为小程序内打开。",
          showCancel: false
        });
      }
    });
  },

  backToWorks() {
    wx.switchTab({ url: "/pages/works/works" });
  }
});
