const { filterProjects } = require("../../utils/search");
const { getProjects, reportSections } = require("../../data/projects");
const { trackEvent } = require("../../utils/analytics");

const filterLabels = ["全部", "Java 后端", "全栈", "小程序", "AI"];
const SEARCH_TRACK_DELAY = 500;
const projects = getProjects();

function buildFilterCounts(allProjects) {
  return filterLabels.map((label) => ({
    label,
    count: filterProjects(allProjects, "", label).length
  }));
}

Page({
  data: {
    activeFilter: "全部",
    filterCounts: buildFilterCounts(projects),
    keyword: "",
    allProjects: projects,
    projects,
    reportSections
  },

  onShow() {
    trackEvent("view_works", { page: "works" });
  },

  setFilter(event) {
    const filter = event.currentTarget.dataset.value;
    this.setData({ activeFilter: filter }, () => this.applySearch());
    trackEvent("search_project", {
      page: "works",
      targetId: filter,
      extra: { type: "filter" }
    });
  },

  updateKeyword(event) {
    const keyword = event.detail.value;
    this.setData({ keyword }, () => this.applySearch());
    clearTimeout(this.searchTrackTimer);
    this.searchTrackTimer = null;

    if (keyword.trim()) {
      this.searchTrackTimer = setTimeout(() => {
        trackEvent("search_project", {
          page: "works",
          targetId: keyword.trim(),
          extra: { type: "keyword" }
        });
        this.searchTrackTimer = null;
      }, SEARCH_TRACK_DELAY);
    }
  },

  clearSearch() {
    clearTimeout(this.searchTrackTimer);
    this.searchTrackTimer = null;
    this.setData({ keyword: "", activeFilter: "全部" }, () => this.applySearch());
  },

  applySearch() {
    this.setData({
      projects: filterProjects(this.data.allProjects, this.data.keyword, this.data.activeFilter)
    });
  },

  openProject(event) {
    const id = event.currentTarget.dataset.id;
    trackEvent("tap_project_card", { page: "works", targetId: id });
    wx.navigateTo({ url: `/pages/project-detail/project-detail?id=${id}` });
  },

  onUnload() {
    clearTimeout(this.searchTrackTimer);
    this.searchTrackTimer = null;
  }
});
