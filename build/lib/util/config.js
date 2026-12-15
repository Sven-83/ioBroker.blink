"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var config_exports = {};
__export(config_exports, {
  AUTO_SNAPSHOT_DAY_DEFAULT: () => AUTO_SNAPSHOT_DAY_DEFAULT,
  AUTO_SNAPSHOT_TIME_DEFAULT: () => AUTO_SNAPSHOT_TIME_DEFAULT,
  AUTO_SNAPSHOT_WEEKS_DEFAULT: () => AUTO_SNAPSHOT_WEEKS_DEFAULT,
  AUTO_SNAPSHOT_WEEKS_MAX: () => AUTO_SNAPSHOT_WEEKS_MAX,
  IMAGE_RETENTION_DEFAULT_H: () => IMAGE_RETENTION_DEFAULT_H,
  IMAGE_RETENTION_MAX_H: () => IMAGE_RETENTION_MAX_H,
  IMAGE_RETENTION_MIN_H: () => IMAGE_RETENTION_MIN_H,
  LIVE_MAX_DEFAULT_S: () => LIVE_MAX_DEFAULT_S,
  LIVE_MAX_MAX_S: () => LIVE_MAX_MAX_S,
  LIVE_MAX_MIN_S: () => LIVE_MAX_MIN_S,
  LIVE_PORT_DEFAULT: () => LIVE_PORT_DEFAULT,
  NOTIFY_INSTANCE_DEFAULT: () => NOTIFY_INSTANCE_DEFAULT,
  POLL_DEFAULT_S: () => POLL_DEFAULT_S,
  POLL_JITTER_MS: () => POLL_JITTER_MS,
  POLL_MAX_S: () => POLL_MAX_S,
  POLL_MIN_S: () => POLL_MIN_S,
  TEST_ORIGIN_ENV: () => TEST_ORIGIN_ENV,
  autoSnapshotDay: () => autoSnapshotDay,
  autoSnapshotTime: () => autoSnapshotTime,
  autoSnapshotWeeks: () => autoSnapshotWeeks,
  ffmpegCommand: () => ffmpegCommand,
  imageRetentionHours: () => imageRetentionHours,
  isUnusedPin: () => isUnusedPin,
  liveBindAddress: () => liveBindAddress,
  liveMaxSeconds: () => liveMaxSeconds,
  livePort: () => livePort,
  normalizeEmail: () => normalizeEmail,
  normalizePin: () => normalizePin,
  notifyInstance: () => notifyInstance,
  notifyUsers: () => notifyUsers,
  pollDelayMs: () => pollDelayMs,
  pollIntervalSeconds: () => pollIntervalSeconds,
  testOrigin: () => testOrigin
});
module.exports = __toCommonJS(config_exports);
var import_node_net = require("node:net");
var import_node_path = require("node:path");
const POLL_DEFAULT_S = 60;
const POLL_MIN_S = 30;
const POLL_MAX_S = 3600;
function pollIntervalSeconds(value) {
  const seconds = Math.round(Number(value));
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return POLL_DEFAULT_S;
  }
  return Math.min(Math.max(seconds, POLL_MIN_S), POLL_MAX_S);
}
const IMAGE_RETENTION_DEFAULT_H = 24;
const IMAGE_RETENTION_MIN_H = 1;
const IMAGE_RETENTION_MAX_H = 720;
function imageRetentionHours(value) {
  const hours = Math.round(Number(value));
  if (!Number.isFinite(hours) || hours <= 0) {
    return IMAGE_RETENTION_DEFAULT_H;
  }
  return Math.min(Math.max(hours, IMAGE_RETENTION_MIN_H), IMAGE_RETENTION_MAX_H);
}
const AUTO_SNAPSHOT_WEEKS_DEFAULT = 2;
const AUTO_SNAPSHOT_WEEKS_MAX = 8;
const AUTO_SNAPSHOT_DAY_DEFAULT = 6;
const AUTO_SNAPSHOT_TIME_DEFAULT = "12:00";
function autoSnapshotWeeks(value) {
  if (value === void 0 || value === null || value === "") {
    return AUTO_SNAPSHOT_WEEKS_DEFAULT;
  }
  const weeks = Math.round(Number(value));
  if (!Number.isFinite(weeks) || weeks < 0) {
    return AUTO_SNAPSHOT_WEEKS_DEFAULT;
  }
  return Math.min(weeks, AUTO_SNAPSHOT_WEEKS_MAX);
}
function autoSnapshotDay(value) {
  if (value === void 0 || value === null || value === "") {
    return AUTO_SNAPSHOT_DAY_DEFAULT;
  }
  const day = Number(value);
  return Number.isInteger(day) && day >= 0 && day <= 6 ? day : AUTO_SNAPSHOT_DAY_DEFAULT;
}
function autoSnapshotTime(value) {
  const match = (typeof value === "string" ? value.trim() : "").match(/^(\d{1,2}):(\d{2})$/);
  if (match) {
    const hour = Number(match[1]);
    const minute = Number(match[2]);
    if (hour <= 23 && minute <= 59) {
      return { hour, minute };
    }
  }
  return autoSnapshotTime(AUTO_SNAPSHOT_TIME_DEFAULT);
}
const LIVE_MAX_DEFAULT_S = 120;
const LIVE_MAX_MIN_S = 30;
const LIVE_MAX_MAX_S = 600;
const LIVE_PORT_DEFAULT = 8766;
function liveMaxSeconds(value) {
  if (value === 0 || value === "0") {
    return 0;
  }
  const seconds = Math.round(Number(value));
  if (value === "" || value === null || !Number.isFinite(seconds) || seconds <= 0) {
    return LIVE_MAX_DEFAULT_S;
  }
  return Math.min(Math.max(seconds, LIVE_MAX_MIN_S), LIVE_MAX_MAX_S);
}
function liveBindAddress(value) {
  const address = typeof value === "string" ? value.trim() : "";
  return (0, import_node_net.isIP)(address) ? address : "127.0.0.1";
}
function livePort(value) {
  const port = Math.round(Number(value));
  return Number.isInteger(port) && port >= 1024 && port <= 65535 ? port : LIVE_PORT_DEFAULT;
}
function ffmpegCommand(value) {
  const path = typeof value === "string" ? value.trim() : "";
  if (!path) {
    return "ffmpeg";
  }
  return (0, import_node_path.isAbsolute)(path) && /^ffmpeg(\.exe)?$/i.test((0, import_node_path.basename)(path)) ? path : void 0;
}
const NOTIFY_INSTANCE_DEFAULT = "telegram.0";
function notifyInstance(value) {
  const instance = typeof value === "string" ? value.trim() : "";
  if (!instance) {
    return NOTIFY_INSTANCE_DEFAULT;
  }
  return /^[a-z0-9][a-z0-9_-]*\.\d{1,3}$/.test(instance) ? instance : void 0;
}
function notifyUsers(value) {
  const text = typeof value === "string" ? value : "";
  return [
    ...new Set(
      text.split(",").map((user) => user.trim()).filter(Boolean)
    )
  ].slice(0, 10);
}
const POLL_JITTER_MS = 5e3;
function pollDelayMs(seconds, random = Math.random) {
  return seconds * 1e3 + Math.floor(random() * POLL_JITTER_MS);
}
function normalizeEmail(value) {
  const email = typeof value === "string" ? value.trim() : "";
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : void 0;
}
function normalizePin(value) {
  const pin = typeof value === "string" ? value.replace(/\s+/g, "") : "";
  return /^\d{4,8}$/.test(pin) ? pin : void 0;
}
function isUnusedPin(value, sessionRestored) {
  return sessionRestored && typeof value === "string" && value !== "";
}
const TEST_ORIGIN_ENV = "BLINK_TEST_ORIGIN";
function testOrigin(value) {
  return value && /^http:\/\/127\.0\.0\.1:\d{1,5}$/.test(value) ? value : void 0;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AUTO_SNAPSHOT_DAY_DEFAULT,
  AUTO_SNAPSHOT_TIME_DEFAULT,
  AUTO_SNAPSHOT_WEEKS_DEFAULT,
  AUTO_SNAPSHOT_WEEKS_MAX,
  IMAGE_RETENTION_DEFAULT_H,
  IMAGE_RETENTION_MAX_H,
  IMAGE_RETENTION_MIN_H,
  LIVE_MAX_DEFAULT_S,
  LIVE_MAX_MAX_S,
  LIVE_MAX_MIN_S,
  LIVE_PORT_DEFAULT,
  NOTIFY_INSTANCE_DEFAULT,
  POLL_DEFAULT_S,
  POLL_JITTER_MS,
  POLL_MAX_S,
  POLL_MIN_S,
  TEST_ORIGIN_ENV,
  autoSnapshotDay,
  autoSnapshotTime,
  autoSnapshotWeeks,
  ffmpegCommand,
  imageRetentionHours,
  isUnusedPin,
  liveBindAddress,
  liveMaxSeconds,
  livePort,
  normalizeEmail,
  normalizePin,
  notifyInstance,
  notifyUsers,
  pollDelayMs,
  pollIntervalSeconds,
  testOrigin
});
//# sourceMappingURL=config.js.map
