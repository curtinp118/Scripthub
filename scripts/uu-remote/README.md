# 网易UU远程 VIP 解锁

## 功能说明

- MITM 重写 `api.nrd.nie.163.com/api/v1/web/user/info`（web 端）与 `api.nrd.nie.163.com/api/v1/user/info`（App 端）响应体，解锁网易UU远程会员状态
- `nickname` 改为 `18888888888`
- `member_type` 改为 `2`
- `member_display_status` 改为 `1`
- `member_expired_at` 改为 `32472115200`（2999-01-01 00:00:00 UTC+8，接口为秒级时间戳）
- `member_additional_desc` 改为 `TG@Curtinp118`
- `coin_balance` 改为 `999999`
- 其余字段（`user_id`、`avatar`、`member_trial_status`、`is_verified_realname` 等）保持服务端原值

## 支持平台

- Quantumult X
- Loon
- Surge

## 使用说明

1. 安装并信任 MITM 证书
2. 添加下方重写规则
3. 打开网易UU远程 App 进入「我的」页面即可生效

## 配置

### Quantumult X

```ini
[rewrite_local]
^https:\/\/api\.nrd\.nie\.163\.com\/api\/v1\/(?:web\/)?user\/info$ url script-response-body https://raw.githubusercontent.com/curtinp118/Scripthub/main/scripts/uu-remote/uu_remote.js

[MITM]
hostname = api.nrd.nie.163.com
```

### Loon

```ini
[Script]
http-response ^https:\/\/api\.nrd\.nie\.163\.com\/api\/v1\/(?:web\/)?user\/info$ script-path=https://raw.githubusercontent.com/curtinp118/Scripthub/main/scripts/uu-remote/uu_remote.js, requires-body=true, timeout=10, tag=网易UU远程VIP解锁, enable=true

[MITM]
hostname = api.nrd.nie.163.com
```

### Surge

```ini
[Script]
网易UU远程VIP解锁 = type=http-response,pattern=^https:\/\/api\.nrd\.nie\.163\.com\/api\/v1\/(?:web\/)?user\/info$,requires-body=1,max-size=1048576,binary-body-mode=0,timeout=888,script-path=https://raw.githubusercontent.com/curtinp118/Scripthub/main/scripts/uu-remote/uu_remote.js

[MITM]
hostname = %APPEND% api.nrd.nie.163.com
```

## 注意事项

- 需要开启 MITM 并信任证书
- `member_expired_at` 按秒级时间戳写入；若客户端显示 1970 年或已过期，说明该字段为毫秒，把脚本常量 `EXPIRE_AT` 改为 `32472115200000` 即可
- 响应体不是 JSON 或缺少 `data` 对象时原样放行，不伪造数据

## 更新记录

- v1.1.0 - 新增 App 端 `/api/v1/user/info` 接口；结构不符时原样放行
- v1.0.0 - 初始版本
