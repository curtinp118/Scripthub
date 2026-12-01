# 古文岛 VIP 解锁

## 功能说明

- MITM 重写 `getUserInfo.aspx` 响应体，解锁古文岛 VIP/SVIP
- `vipTime` / `svipTime` 改为 `2999-01-01 00:00:00.000`
- `vipTimeSpan` / `svipTimeSpan` 改为 `32472115200000`（2999-01-01 00:00:00 UTC+8）
- `phoneNum` 改为 `18888888888`
- `nicheng`（昵称）改为 `TG@curtinp118`
- `jingyan`（经验）与 `suiyin`（碎银）改为 `999999`
- `downloadNum`（下载次数）改为 `999999`
- `shebeiIsMore`（多设备标记）改为 `true`
- 第二个接口 `deductionDownloadNum.aspx`：`code` 改为 `200`、`objectEx` 改为 `true`，放行下载/分享次数扣减校验
- 其余字段（`id`、`pwd`、`upTime` 等）保持服务端原值

## 支持平台

- Quantumult X
- Loon
- Surge

## 使用说明

1. 安装并信任 MITM 证书
2. 添加下方重写规则
3. 打开古文岛 App 进入「我的」页面即可生效

## 配置

### Quantumult X

```ini
[rewrite_local]
^https:\/\/app\d+\.guwendao\.net\/router\/user\/(getUserInfo|deductionDownloadNum)\.aspx url script-response-body https://raw.githubusercontent.com/curtinp118/Scripthub/main/scripts/guwendao/guwendao.js

[MITM]
hostname = *.guwendao.net
```

### Loon

```ini
[Script]
http-response ^https:\/\/app\d+\.guwendao\.net\/router\/user\/(getUserInfo|deductionDownloadNum)\.aspx script-path=https://raw.githubusercontent.com/curtinp118/Scripthub/main/scripts/guwendao/guwendao.js, requires-body=true, timeout=10, tag=古文岛VIP解锁, enable=true

[MITM]
hostname = *.guwendao.net
```

### Surge

```ini
[Script]
古文岛VIP解锁 = type=http-response,pattern=^https:\/\/app\d+\.guwendao\.net\/router\/user\/(getUserInfo|deductionDownloadNum)\.aspx,requires-body=1,max-size=1048576,binary-body-mode=0,timeout=888,script-path=https://raw.githubusercontent.com/curtinp118/Scripthub/main/scripts/guwendao/guwendao.js

[MITM]
hostname = %APPEND% *.guwendao.net
```

## 注意事项

- 需要开启 MITM 并信任证书
- 接口主机为 `app{数字}.guwendao.net`，故 MITM 使用 `*.guwendao.net` 通配
- 响应体不是 JSON 或缺少 `result.user` 时原样放行，不伪造数据
- `deductionDownloadNum.aspx` 的 `message` 字段保留服务端原文（如「下载或分享次数不足」），只放开 `code` / `objectEx`

## 更新记录

- v1.1.0 - 新增 `deductionDownloadNum.aspx` 拦截，`code` → 200、`objectEx` → true
- v1.0.0 - 初始版本
