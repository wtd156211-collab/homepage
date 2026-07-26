const { getAvatarUrl, chooseProfileAvatar } = require("../../utils/avatar");
const { CONTACT_QR_IMAGE, SHARE_TITLE, SHARE_PATH } = require("../../config/profile");
const { trackEvent } = require("../../utils/analytics");

const POSTER_WIDTH = 750;
const POSTER_HEIGHT = 1120;
const POSTER_CONTENT = {
  kicker: "Java Backend Intern",
  name: "王提多",
  role: "Java 工程师 / 全栈开发实习",
  tags: ["Java 后端", "Spring Boot", "MySQL", "Redis"],
  stats: [
    ["Top 5%", "专业成绩"],
    ["3+", "完整项目"],
    ["实习", "求职类型"]
  ],
  projectLabel: "Representative Work",
  projectTitle: "云岚到家家政服务平台",
  projectDescription: "参与订单、搜索、支付、优惠券、缓存与异步消息链路，关注业务落地和后端稳定性。",
  contactTitle: "扫码或联系我",
  email: "2501472999@qq.com",
  phone: "17739133271"
};

function getImagePath(src, label) {
  const candidates = [...new Set([src, src.replace(/^\//, "")])];

  return candidates.reduce(
    (pending, candidate) => pending.catch(
      () => new Promise((resolve, reject) => {
        wx.getImageInfo({
          src: candidate,
          success: (res) => resolve(res.path),
          fail: reject
        });
      })
    ),
    Promise.reject(new Error(`${label}加载失败`))
  );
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
    const isLastVisibleLine = index === maxLines - 1 && lines.length > maxLines;
    let visibleText = item;
    while (isLastVisibleLine && visibleText && ctx.measureText(`${visibleText}...`).width > maxWidth) {
      visibleText = visibleText.slice(0, -1);
    }
    ctx.fillText(isLastVisibleLine ? `${visibleText}...` : visibleText, x, y + index * lineHeight);
  });
}

function isAlbumPermissionError(error) {
  return Boolean(error && (error.isAlbumPermissionError || /auth deny|authorize|permission/i.test(error.errMsg || error.message || "")));
}

function createAlbumPermissionError(settingsPrompted = false) {
  const error = new Error("相册权限未授权");
  error.isAlbumPermissionError = true;
  error.settingsPrompted = settingsPrompted;
  return error;
}

Page({
  data: {
    avatarUrl: getAvatarUrl(),
    posterImagePath: "",
    posterError: false,
    isPosterGenerating: true,
    showPosterActions: false
  },

  onShow() {
    this.setData({ avatarUrl: getAvatarUrl() });
    trackEvent("view_share_poster", { page: "share-poster" });
  },

  onReady() {
    this.refreshPoster().catch((error) => {
      console.error("海报预览生成失败", error);
    });
  },

  chooseAvatar() {
    chooseProfileAvatar()
      .then((avatarUrl) => {
        this.setData({ avatarUrl });
        return this.refreshPoster();
      })
      .then(() => {
        wx.showToast({ title: "头像已更新", icon: "success" });
      })
      .catch((error) => {
        if (error && error.errMsg && /cancel/i.test(error.errMsg)) return;
        wx.showToast({ title: "头像更新失败", icon: "none" });
      });
  },

  copyContact() {
    trackEvent("copy_share_contact", { page: "share-poster", targetId: "contact" });
    wx.setClipboardData({
      data: `王提多，电话 ${POSTER_CONTENT.phone}，邮箱 ${POSTER_CONTENT.email}`,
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

  async retryPoster() {
    try {
      await this.refreshPoster();
    } catch (error) {
      wx.showToast({ title: "海报生成失败", icon: "none" });
    }
  },

  async savePosterToAlbum() {
    this.setData({ showPosterActions: false });
    wx.showLoading({ title: "生成中" });

    try {
      const tempFilePath = await this.refreshPoster();
      await this.saveImage(tempFilePath);
    } catch (error) {
      console.error("保存海报失败", error);
      if (!isAlbumPermissionError(error)) {
        wx.showModal({
          title: "保存失败",
          content: "海报生成或保存失败，请稍后重试。",
          showCancel: false
        });
      }
    } finally {
      wx.hideLoading();
    }
  },

  async refreshPoster() {
    const generationId = (this.posterGenerationId || 0) + 1;
    this.posterGenerationId = generationId;
    this.setData({ isPosterGenerating: true, posterError: false });

    try {
      const tempFilePath = await this.drawPoster();
      if (generationId === this.posterGenerationId) {
        this.setData({ posterImagePath: tempFilePath, isPosterGenerating: false });
      }
      return tempFilePath;
    } catch (error) {
      if (generationId === this.posterGenerationId) {
        this.setData({ posterError: true, isPosterGenerating: false });
      }
      throw error;
    }
  },

  async drawPoster() {
    const ctx = wx.createCanvasContext("posterCanvas", this);
    const avatarPath = await getImagePath(this.data.avatarUrl, "头像").catch(() => "");
    let qrPath;

    try {
      qrPath = await getImagePath(CONTACT_QR_IMAGE, "二维码");
    } catch (error) {
      console.error("二维码资源加载失败", error);
      throw new Error("二维码加载失败");
    }

    ctx.setFillStyle("#F7F7F7");
    ctx.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);
    drawRoundFill(ctx, 34, 34, 682, 1052, 46, "#EDEDED");
    drawRoundFill(ctx, 56, 56, 638, 1008, 34, "#FFFFFF");
    drawRoundStroke(ctx, 56, 56, 638, 1008, 34, "rgba(17, 17, 17, 0.16)", 2);

    ctx.save();
    roundRect(ctx, 56, 56, 638, 1008, 34);
    ctx.clip();
    ctx.beginPath();
    ctx.arc(659, 91, 155, 0, Math.PI * 2);
    ctx.setStrokeStyle("rgba(17, 17, 17, 0.16)");
    ctx.setLineWidth(2);
    ctx.stroke();
    ctx.restore();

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
    ctx.fillText(POSTER_CONTENT.kicker, 266, 184);
    ctx.setFontSize(58);
    ctx.fillText(POSTER_CONTENT.name, 266, 248);
    ctx.setFillStyle("#606975");
    ctx.setFontSize(25);
    ctx.fillText(POSTER_CONTENT.role, 266, 292);

    let tagX = 90;
    POSTER_CONTENT.tags.forEach((tag) => {
      ctx.setFontSize(22);
      const tagWidth = ctx.measureText(tag).width + 40;
      drawRoundFill(ctx, tagX, 344, tagWidth, 48, 24, "#EDEDED");
      ctx.setFillStyle("#111111");
      ctx.fillText(tag, tagX + 20, 376);
      tagX += tagWidth + 12;
    });

    POSTER_CONTENT.stats.forEach((item, index) => {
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
    ctx.fillText(POSTER_CONTENT.projectLabel, 122, 646);
    ctx.setFontSize(32);
    ctx.fillText(POSTER_CONTENT.projectTitle, 122, 700);
    ctx.setFillStyle("#606975");
    ctx.setFontSize(24);
    drawWrappedText(ctx, POSTER_CONTENT.projectDescription, 122, 748, 506, 34, 2);

    ctx.setStrokeStyle("#D9D9D9");
    ctx.setLineWidth(2);
    ctx.setLineDash([10, 8], 0);
    ctx.beginPath();
    ctx.moveTo(90, 862);
    ctx.lineTo(660, 862);
    ctx.stroke();
    ctx.setLineDash([], 0);

    ctx.save();
    roundRect(ctx, 90, 904, 160, 160, 28);
    ctx.clip();
    ctx.drawImage(qrPath, 90, 904, 160, 160);
    ctx.restore();

    ctx.setFillStyle("#111111");
    ctx.setFontSize(30);
    ctx.fillText(POSTER_CONTENT.contactTitle, 282, 946);
    ctx.setFillStyle("#606975");
    ctx.setFontSize(24);
    ctx.fillText(POSTER_CONTENT.email, 282, 994);
    ctx.fillText(POSTER_CONTENT.phone, 282, 1034);

    return new Promise((resolve, reject) => {
      ctx.draw(false, () => {
        wx.canvasToTempFilePath(
          {
            canvasId: "posterCanvas",
            width: POSTER_WIDTH,
            height: POSTER_HEIGHT,
            destWidth: POSTER_WIDTH * 2,
            destHeight: POSTER_HEIGHT * 2,
            success: (res) => resolve(res.tempFilePath),
            fail: reject
          },
          this
        );
      });
    });
  },

  ensurePhotoAlbumPermission() {
    return new Promise((resolve, reject) => {
      wx.getSetting({
        success: (result) => {
          if (result.authSetting["scope.writePhotosAlbum"] === false) {
            this.openPhotoAlbumSettings().then(resolve).catch(reject);
            return;
          }
          resolve();
        },
        fail: reject
      });
    });
  },

  openPhotoAlbumSettings() {
    return new Promise((resolve, reject) => {
      wx.showModal({
        title: "需要相册权限",
        content: "允许保存到相册后，才能保存这张海报。",
        success: (result) => {
          if (!result.confirm) {
            reject(createAlbumPermissionError(true));
            return;
          }
          wx.openSetting({
            success: (setting) => {
              if (setting.authSetting["scope.writePhotosAlbum"]) {
                resolve();
                return;
              }
              reject(createAlbumPermissionError(true));
            },
            fail: reject
          });
        },
        fail: reject
      });
    });
  },

  writeImageToAlbum(tempFilePath) {
    return new Promise((resolve, reject) => {
      wx.saveImageToPhotosAlbum({
        filePath: tempFilePath,
        success: resolve,
        fail: reject
      });
    });
  },

  saveImage(tempFilePath) {
    return this.ensurePhotoAlbumPermission()
      .then(() => this.writeImageToAlbum(tempFilePath))
      .catch((error) => {
        if (!isAlbumPermissionError(error) || error.settingsPrompted) throw error;
        return this.openPhotoAlbumSettings().then(() => this.writeImageToAlbum(tempFilePath));
      })
      .then(() => {
        trackEvent("save_share_poster", { page: "share-poster", targetId: "album" });
        wx.showToast({ title: "已保存到相册", icon: "success" });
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
