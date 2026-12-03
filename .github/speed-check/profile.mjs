// Web Platform Slow 4G Mobile Check Profile (owner: Diego Salazar).
// lighthouse_settings copied unchanged. Do not edit here: changes go through a
// PR on the profile and Diego's review.
export const lighthouseSettings = {
  formFactor: "mobile",
  throttlingMethod: "simulate",
  throttling: {
    rttMs: 150,
    throughputKbps: 1638.4,
    requestLatencyMs: 562.5,
    downloadThroughputKbps: 1474.56,
    uploadThroughputKbps: 675,
    cpuSlowdownMultiplier: 4,
  },
  screenEmulation: {
    width: 375,
    height: 812,
    deviceScaleFactor: 3,
    mobile: true,
    disabled: false,
  },
};

export const lighthouseConfig = {
  extends: "lighthouse:default",
  settings: { ...lighthouseSettings, onlyCategories: ["performance"] },
};

// The profile's required values. speed-budget.json may be stricter, never looser.
export const requiredBudget = {
  performance_score_min: { required: 90, stricter: "higher" },
  size_grid_shift_px_max: { required: 0, stricter: "lower" },
  size_button_min_px: { required: 44, stricter: "higher" },
};

// The profile's watched elements. A missing one fails the check.
export const watchedTestIds = [
  "size-grid",
  "size-button",
  "size-button-sold-out",
  "main-photo",
  "price",
];
