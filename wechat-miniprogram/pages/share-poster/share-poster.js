const { getAvatarUrl, chooseProfileAvatar } = require("../../utils/avatar");
const { SHARE_TITLE, SHARE_PATH } = require("../../config/profile");
const { trackEvent } = require("../../utils/analytics");

function getImagePath(src) {
  return new Promise((resolve, reject) => {
    wx.getImageInfo({
      src,
      success: (res) => resolve(res.path),
      fail: reject
    });
  });
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawRoundFill(ctx, x, y, width, height, radius, color) {
  roundRect(ctx, x, y, width, height, radius);
  ctx.setFillStyle(color);
  ctx.fill();
}

function drawRoundStroke(ctx, x, y, width, height, radius, color, lineWidth = 2) {
  roundRect(ctx, x, y, width, height, radius);
  ctx.setStrokeStyle(color);
  ctx.setLineWidth(lineWidth);
  ctx.stroke();
}

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const chars = String(text).split("");
  const lines = [];
  let line = "";

  chars.forEach((char) => {
    const nextLine = line + char;
    if (ctx.measureText(nextLine).width > maxWidth && line) {
      lines.push(line);
      line = char;
    } else {
      line = nextLine;
    }
  });

  if (line) lines.push(line);
  lines.slice(0, maxLines).forEach((item, index) => {
    ctx.fillText(item, x, y + index * lineHeight);
  });
}

Page({
  data: {
    avatarUrl: getAvatarUrl(),
    showPosterActions: false,
    tags: ["Java 后端", "Spring Boot", "MySQL", "Redis"],
    highlights: [
      { value: "Top 5%", label: "专业成绩" },
      { value: "3+", label: "完整项目" },
      { value: "实习", label: "求职类型" }
    ]
  },

  onShow() {
    this.setData({ avatarUrl: getAvatarUrl() });
    trackEvent("view_share_poster", { page: "share-poster" });
  },

  chooseAvatar() {
    chooseProfileAvatar()
      .then((avatarUrl) => {
        this.setData({ avatarUrl });
        wx.showToast({ title: "头像已更新", icon: "success" });
      })
      .catch(() => {
        wx.showToast({ title: "未选择头像", icon: "none" });
      });
  },

  copyContact() {
    trackEvent("copy_share_contact", { page: "share-poster", targetId: "contact" });
    wx.setClipboardData({
      data: "王提多｜电话 17739133271｜邮箱 2501472999@qq.com",
      success() {
        wx.showToast({ title: "联系信息已复制", icon: "success" });
      }
    });
  },

  savePoster() {
    this.setData({ showPosterActions: true });
  },

  closePosterActions() {
    this.setData({ showPosterActions: false });
  },

  noop() {},

  savePosterToAlbum() {
    this.setData({ showPosterActions: false });
    wx.showLoading({ title: "生成中" });
    this.drawPoster()
      .then((tempFilePath) => this.saveImage(tempFilePath))
      .catch(() => {
        wx.showModal({
          title: "保存失败",
          content: "海报生成失败，请稍后再试。",
          showCancel: false
        });
      })
      .finally(() => {
        wx.hideLoading();
      });
  },

  async drawPoster() {
    const ctx = wx.createCanvasContext("posterCanvas", this);
    const width = 750;
    const height = 1120;
    const avatarPath = await getImagePath(this.data.avatarUrl).catch(() => "");
    const qrPath = await getImagePath("/assets/stitch/contact-qr.jpg").catch(() => "");

    ctx.setFillStyle("#F7F7F7");
    ctx.fillRect(0, 0, width, height);

    drawRoundFill(ctx, 34, 34, 682, 1052, 46, "#EDEDED");
    drawRoundFill(ctx, 56, 56, 638, 1008, 34, "#FFFFFF");
    drawRoundStroke(ctx, 56, 56, 638, 1008, 34, "rgba(17, 17, 17, 0.16)", 2);

    ctx.setFillStyle("#111111");
    roundRect(ctx, 90, 96, 112, 10, 5);
    ctx.fill();

    if (avatarPath) {
      ctx.save();
      roundRect(ctx, 90, 152, 148, 148, 40);
      ctx.clip();
      ctx.drawImage(avatarPath, 90, 152, 148, 148);
      ctx.restore();
      drawRoundStroke(ctx, 90, 152, 148, 148, 40, "#111111", 2);
    } else {
      drawRoundFill(ctx, 90, 152, 148, 148, 40, "#EDEDED");
      ctx.setFillStyle("#111111");
      ctx.setFontSize(44);
      ctx.fillText("TD", 132, 238);
    }

    ctx.setFillStyle("#111111");
    ctx.setFontSize(22);
    ctx.fillText("Java Backend Intern", 266, 184);
    ctx.setFontSize(58);
    ctx.fillText("王提多", 266, 248);
    ctx.setFillStyle("#606975");
    ctx.setFontSize(25);
    ctx.fillText("Java 工程师 / 全栈开发实习", 266, 292);

    const tags = ["Java 后端", "Spring Boot", "MySQL", "Redis"];
    let tagX = 90;
    tags.forEach((tag) => {
      const tagWidth = ctx.measureText(tag).width + 40;
      drawRoundFill(ctx, tagX, 344, tagWidth, 48, 24, "#EDEDED");
      ctx.setFillStyle("#111111");
      ctx.setFontSize(22);
      ctx.fillText(tag, tagX + 20, 376);
      tagX += tagWidth + 12;
    });

    const stats = [
      ["Top 5%", "专业成绩"],
      ["3+", "完整项目"],
      ["实习", "求职类型"]
    ];
    stats.forEach((item, index) => {
      const x = 90 + index * 188;
      drawRoundFill(ctx, x, 430, 168, 120, 26, "#F7F7F7");
      ctx.setFillStyle("#111111");
      ctx.setFontSize(28);
      ctx.fillText(item[0], x + 28, 482);
      ctx.setFillStyle("#606975");
      ctx.setFontSize(20);
      ctx.fillText(item[1], x + 28, 520);
    });

    drawRoundFill(ctx, 90, 592, 570, 214, 30, "#FFFFFF");
    drawRoundStroke(ctx, 90, 592, 570, 214, 30, "#EDEDED", 2);
    ctx.setFillStyle("#111111");
    ctx.setFontSize(21);
    ctx.fillText("Representative Work", 122, 646);
    ctx.setFontSize(32);
    ctx.fillText("云岚到家家政服务平台", 122, 700);
    ctx.setFillStyle("#606975");
    ctx.setFontSize(24);
    drawWrappedText(ctx, "参与订单、搜索、支付、优惠券、缓存与异步消息链路，关注业务落地和后端稳定性。", 122, 748, 506, 34, 2);

    ctx.setStrokeStyle("#D9D9D9");
    ctx.setLineWidth(2);
    ctx.setLineDash([10, 8], 0);
    ctx.beginPath();
    ctx.moveTo(90, 862);
    ctx.lineTo(660, 862);
    ctx.stroke();
    ctx.setLineDash([], 0);

    if (qrPath) {
      ctx.save();
      roundRect(ctx, 90, 904, 160, 160, 28);
      ctx.clip();
      ctx.drawImage(qrPath, 90, 904, 160, 160);
      ctx.restore();
    } else {
      drawRoundFill(ctx, 90, 904, 160, 160, 28, "#EDEDED");
    }

    ctx.setFillStyle("#111111");
    ctx.setFontSize(30);
    ctx.fillText("扫码或联系我", 282, 946);
    ctx.setFillStyle("#606975");
    ctx.setFontSize(24);
    ctx.fillText("2501472999@qq.com", 282, 994);
    ctx.fillText("17739133271", 282, 1034);

    return new Promise((resolve, reject) => {
      ctx.draw(false, () => {
        wx.canvasToTempFilePath(
          {
            canvasId: "posterCanvas",
            width,
            height,
            destWidth: width * 2,
            destHeight: height * 2,
            success: (res) => resolve(res.tempFilePath),
            fail: reject
          },
          this
        );
      });
    });
  },

  saveImage(tempFilePath) {
    wx.saveImageToPhotosAlbum({
      filePath: tempFilePath,
      success() {
        trackEvent("save_share_poster", { page: "share-poster", targetId: "album" });
        wx.showToast({ title: "已保存到相册", icon: "success" });
      },
      fail() {
        wx.showModal({
          title: "需要相册权限",
          content: "请允许保存到相册后重新尝试。",
          showCancel: false
        });
      }
    });
  },

  onShareAppMessage() {
    trackEvent("share_resume", { page: "share-poster", targetId: "native_share" });
    return {
      title: SHARE_TITLE,
      path: SHARE_PATH
    };
  }
});
