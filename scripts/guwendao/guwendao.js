/******************************
脚本名称：古文岛VIP解锁
Version  : v1.1.0
更新时间：2026-12-01
作者：curtinp118
Platform : Quantumult X / Loon / Surge
脚本功能：解锁古文岛 VIP/SVIP、经验、碎银、下载次数、多设备标记、昵称与手机号，
          并放行下载/分享次数的扣减校验

使用说明：
打开古文岛 App 进入「我的」页面即可生效；下载或分享时不再提示次数不足。

[rewrite_local]
^https:\/\/app\d+\.guwendao\.net\/router\/user\/(getUserInfo|deductionDownloadNum)\.aspx url script-response-body https://raw.githubusercontent.com/curtinp118/Scripthub/main/scripts/guwendao/guwendao.js

[MITM]
hostname = *.guwendao.net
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
var SCRIPT_NAME = "古文岛";
var SCRIPT_VERSION = "v1.1.0";
var USER_INFO_PATH = "guwendao.net/router/user/getUserInfo.aspx";
var DEDUCTION_PATH = "guwendao.net/router/user/deductionDownloadNum.aspx";
// 2999-01-01 00:00:00 (UTC+8) = 32472115200000
var EXPIRE_TIME = 32472115200000;
var EXPIRE_DATE = "2999-01-01 00:00:00.000";
var PHONE_NUM = "18888888888";
var NICHENG = "TG@Curtinp118";
var JINGYAN = 999999;
var SUIYIN = 999999;
var DOWNLOAD_NUM = 999999;
var SHEBEI_IS_MORE = true;
var SUCCESS_CODE = 200;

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
  return url.indexOf(USER_INFO_PATH) !== -1;
}

function isDeductionUrl(url) {
  return url.indexOf(DEDUCTION_PATH) !== -1;
}

function getUser(body) {
  if (!body || typeof body !== "object") return null;
  if (!body.result || typeof body.result !== "object") return null;
  var user = body.result.user;
  return user && typeof user === "object" ? user : null;
}

function isDeductionBody(body) {
  if (!body || typeof body !== "object") return false;
  if (!Object.prototype.hasOwnProperty.call(body, "code")) return false;
  return body.result === null || body.result === undefined;
}

function patchUser(user) {
  user.vipTime = EXPIRE_DATE;
  user.vipTimeSpan = EXPIRE_TIME;
  user.svipTime = EXPIRE_DATE;
  user.svipTimeSpan = EXPIRE_TIME;
  user.phoneNum = PHONE_NUM;
  user.nicheng = NICHENG;
  user.jingyan = JINGYAN;
  user.suiyin = SUIYIN;
  user.downloadNum = DOWNLOAD_NUM;
  user.shebeiIsMore = SHEBEI_IS_MORE;
}

function patchDeduction(body) {
  body.code = SUCCESS_CODE;
  body.objectEx = true;
}

function runUserInfo(body) {
  var user = getUser(body);
  if (!user) {
    Logger.status("⚠️", "Unexpected response structure");
    Logger.separator();
    Logger.summary(1, 0, 1, "No result.user");
    return done(body);
  }

  Logger.field("Nickname", user.nicheng || "-");
  Logger.field("VIP", user.vipTime);
  Logger.field("SVIP", user.svipTime);
  Logger.field("Phone", user.phoneNum);
  Logger.field("Jingyan", user.jingyan);
  Logger.field("Suiyin", user.suiyin);
  Logger.field("Download", user.downloadNum);
  Logger.field("MultiDevice", user.shebeiIsMore);

  patchUser(user);

  Logger.status("✅", "VIP/SVIP unlocked");
  Logger.message("Expire at " + EXPIRE_DATE);
  Logger.separator();
  Logger.summary(1, 1, 0, "Success");
  return done(body);
}

function runDeduction(body) {
  Logger.field("Code", body.code);
  Logger.field("Message", body.message || "-");

  patchDeduction(body);

  Logger.status("✅", "Deduction allowed");
  Logger.message("code " + SUCCESS_CODE + ", objectEx true");
  Logger.separator();
  Logger.summary(1, 1, 0, "Success");
  return done(body);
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

  if (isUserInfoUrl(url)) return runUserInfo(body);
  if (isDeductionUrl(url)) return runDeduction(body);

  if (noRequest) {
    if (getUser(body)) return runUserInfo(body);
    if (isDeductionBody(body)) return runDeduction(body);
  }

  Logger.status("ℹ️", "No matching endpoint");
  Logger.separator();
  Logger.summary(1, 0, 0, "Skipped");
  return done(body);
}

try {
  run();
} catch (e) {
  console.log("fatal:", e);
  done(typeof $response !== "undefined" && $response.body ? $response.body : "");
}
