# 蛋蛋不语 VIP 解锁

## 功能说明

- 解锁VIP
- 覆盖两处接口：`38.76.202.248:8000` 旧接口 + `supabase.opengl.top` 新接口（`/rest/v1/profiles`）

## 支持平台

- Quantumult X
- Loon
- Surge

## 使用说明

1. 安装并信任 MITM 证书
2. 添加下方重写规则（两条接口规则都要加）
3. 打开蛋蛋不语 App 即可生效

## 配置

### Quantumult X

```ini
[rewrite_local]
^http:\/\/38\.76\.202\.248:8000\/.*profiles.* url script-response-body https://raw.githubusercontent.com/curtinp118/Scripthub/main/scripts/dandanvip/dandanvip_unlock.js
^https:\/\/supabase\.opengl\.top\/+rest\/v1\/profiles(?:\?.*)?$ url script-response-body https://raw.githubusercontent.com/curtinp118/Scripthub/main/scripts/dandanvip/dandanvip_unlock.js

[MITM]
hostname = 38.76.202.248, supabase.opengl.top
```

### Loon

```ini
[Script]
http-response ^http:\/\/38\.76\.202\.248:8000\/.*profiles.* script-path=https://raw.githubusercontent.com/curtinp118/Scripthub/main/scripts/dandanvip/dandanvip_unlock.js, requires-body=true, timeout=10, tag=蛋蛋不语VIP解锁, enable=true
http-response ^https:\/\/supabase\.opengl\.top\/+rest\/v1\/profiles(?:\?.*)?$ script-path=https://raw.githubusercontent.com/curtinp118/Scripthub/main/scripts/dandanvip/dandanvip_unlock.js, requires-body=true, timeout=10, tag=蛋蛋不语VIP解锁-Supabase, enable=true

[MITM]
hostname = 38.76.202.248, supabase.opengl.top
```

### Surge

```ini
[Script]
蛋蛋不语VIP解锁 = type=http-response, pattern=^http:\/\/38\.76\.202\.248:8000\/.*profiles.*, requires-body=1, script-path=https://raw.githubusercontent.com/curtinp118/Scripthub/main/scripts/dandanvip/dandanvip_unlock.js

[MITM]
hostname = %APPEND% 38.76.202.248
```

## 注意事项

- 需要开启 MITM 并信任证书
- 仅修改用户信息（profiles）接口响应
- 新接口正则收紧为精确匹配 `\/+rest\/v1\/profiles(?:\?.*)?$`，不要写回 `.*profiles.*` 宽匹配，避免误伤其它接口
- Loon 两条规则的 tag 不能重复，第二条用 `蛋蛋不语VIP解锁-Supabase`

## 更新记录

- v1.1.0 - 新增 `supabase.opengl.top` 新接口，正则改为精确匹配
- v1.0.0 - 初始版本
