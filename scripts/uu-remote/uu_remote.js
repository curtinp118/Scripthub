/******************************
脚本名称：网易UU远程VIP解锁
Version  : v1.1.0
更新时间：2026-12-01
作者：curtinp118
Platform : Quantumult X / Loon / Surge
脚本功能：解锁网易UU远程会员状态，改写昵称、会员到期时间、版本描述与金币余额
          覆盖 web 端与 App 端两个 user/info 接口

使用说明：
打开网易UU远程 App 进入「我的」页面即可生效。

[rewrite_local]
^https:\/\/api\.nrd\.nie\.163\.com\/api\/v1\/(?:web\/)?user\/info$ url script-response-body https://raw.githubusercontent.com/curtinp118/Scripthub/main/scripts/uu-remote/uu_remote.js

[MITM]
hostname = api.nrd.nie.163.com
*******************************/

// ========== 三端适配层 ==========
var isQX = typeof $task !== "undefined";
var isLoon = typeof $loon !== "undefined";
var isSurge = typeof $httpClient !== "undefined" && !isLoon;

// ========== Logger 模块 ==========
var Logger = {
  scriptStart: function (name, version, platform, requestType) {
    var now = new Date();
    var pad = function (n) { return String(n).padStart(2, "0"); };
    var time = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate()) + " " + pad(now.getHours()) + ":" + pad(now.getMinutes()) + ":" + pad(now.getSeconds());
    console.log("🚀 Script Start");
    console.log("Time     : " + time);
    console.log("Version  : " + version + " | " + platform + " | " + requestType);
    console.log("Platform : " + platform);
    console.log("------------------------------------");
  },

  field: function (label, value) {
    var padding = "              ";
    var key = (label + padding).substring(0, 14);
    console.log(key + ": " + value);
  },

  status: function (icon, text) { this.field("Status", icon + " " + text); },
  message: function (val) { this.field("Message", val); },
  separator: function () { console.log("------------------------------------"); },
  summary: function (total, success, failed, result) {
    console.log("📊 Summary");
    console.log("Total      : " + total);
    console.log("Success    : " + success);
    console.log("Failed     : " + failed);
    console.log("🎯 Result  : " + result);
    console.log("End");
  }
};

// ========== 常量 ==========
var SCRIPT_NAME = "网易UU远程";
var SCRIPT_VERSION = "v1.1.0";
var USER_INFO_PATHS = [
  "/api/v1/web/user/info",
  "/api/v1/user/info"
];
// 2999-01-01 00:00:00 (UTC+8)：接口按秒存储时间戳
var EXPIRE_AT = 32472115200;
var NICKNAME = "18888888888";
var MEMBER_TYPE = 2;
var MEMBER_DISPLAY_STATUS = 1;
var MEMBER_ADDITIONAL_DESC = "TG@Curtinp118";
var COIN_BALANCE = 999999;

function getPlatform() {
  if (isQX) return "Quantumult X";
  if (isLoon) return "Loon";
  if (isSurge) return "Surge";
  return "Unknown";
}

function done(body) {
  $done({ body: typeof body === "string" ? body : JSON.stringify(body) });
}

function getRequestUrl() {
  return typeof $request !== "undefined" && $request.url ? $request.url : "";
}

function isUserInfoUrl(url) {
  for (var i = 0; i < USER_INFO_PATHS.length; i++) {
    var path = USER_INFO_PATHS[i];
    var idx = url.indexOf(path);
    if (idx === -1) continue;
    var rest = url.substring(idx + path.length);
    if (rest === "" || rest.charAt(0) === "?") return true;
  }
  return false;
}

function getUserData(body) {
  if (!body || typeof body !== "object") return null;
  var data = body.data;
  return data && typeof data === "object" ? data : null;
}

function isKnownUserData(data) {
  return Object.prototype.hasOwnProperty.call(data, "member_type") ||
    Object.prototype.hasOwnProperty.call(data, "nickname") ||
    Object.prototype.hasOwnProperty.call(data, "user_id");
}

function patchUserData(data) {
  data.nickname = NICKNAME;
  data.member_type = MEMBER_TYPE;
  data.member_display_status = MEMBER_DISPLAY_STATUS;
  data.member_expired_at = EXPIRE_AT;
  data.member_additional_desc = MEMBER_ADDITIONAL_DESC;
  data.coin_balance = COIN_BALANCE;
}

function run() {
  Logger.scriptStart(SCRIPT_NAME, SCRIPT_VERSION, getPlatform(), "Response");

  var raw = typeof $response !== "undefined" && $response.body ? $response.body : "";
  if (!raw) {
    Logger.status("❌", "Empty response body");
    return done("");
  }

  var body;
  try {
    body = JSON.parse(raw);
  } catch (e) {
    Logger.status("❌", "JSON parse error");
    return done(raw);
  }

  var url = getRequestUrl();
  var noRequest = typeof $request === "undefined";

  if (!isUserInfoUrl(url) && !noRequest) {
    Logger.status("ℹ️", "No matching endpoint");
    Logger.separator();
    Logger.summary(1, 0, 0, "Skipped");
    return done(raw);
  }

  var data = getUserData(body);
  if (!data) {
    Logger.status("⚠️", "Unexpected response structure");
    Logger.separator();
    Logger.summary(1, 0, 1, "No data object");
    return done(raw);
  }

  if (!isKnownUserData(data)) {
    Logger.status("⚠️", "Unknown user data structure");
    Logger.separator();
    Logger.summary(1, 0, 1, "Missing user fields");
    return done(raw);
  }

  Logger.field("Nickname", data.nickname || "-");
  Logger.field("MemberType", data.member_type);
  Logger.field("ExpireAt", data.member_expired_at);
  Logger.field("Coin", data.coin_balance);

  patchUserData(data);

  Logger.status("✅", "Member unlocked");
  Logger.message("member_type " + MEMBER_TYPE + ", expire " + EXPIRE_AT);
  Logger.separator();
  Logger.summary(1, 1, 0, "Success");
  return done(body);
}

try {
  run();
} catch (e) {
  console.log("fatal:", e);
  done(typeof $response !== "undefined" && $response.body ? $response.body : "");
}
