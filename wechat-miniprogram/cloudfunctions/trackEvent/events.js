const SUPPORTED_EVENTS = [
  "view_home",
  "tap_home_resume",
  "tap_home_works",
  "tap_home_contact",
  "tap_project_card",
  "view_works",
  "search_project",
  "view_resume",
  "download_resume",
  "share_resume",
  "view_project_detail",
  "view_project_source",
  "tap_project_demo",
  "tap_project_contact",
  "share_project",
  "view_contact",
  "submit_message",
  "view_share_poster",
  "copy_share_contact",
  "save_share_poster"
];

function isSupportedEvent(event) {
  return SUPPORTED_EVENTS.includes(event);
}

module.exports = {
  SUPPORTED_EVENTS,
  isSupportedEvent
};
