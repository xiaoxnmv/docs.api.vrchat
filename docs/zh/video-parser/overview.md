---
outline: deep
description: "kipfel.link 视频解析 API 接口概览：主备接口地址、版本选型指南、Unity UA 请求分流机制、通用错误码与受限制平台说明。"
prev:
  text: "首页"
  link: "/zh/"
next:
  text: "v1 核心接口"
  link: "/zh/video-parser/v1"
---

# 接口概览与规范

专为 VRChat 玩家与地图作者准备的免费音视频解析服务，支持直链播放、B 站弹幕、逐字歌词、GPU 封面以及世界点歌槽位。

## 接口地址

| 节点 | 基础地址 | 适用场景 |
|---|---|---|
| **主线** | `https://api.kipfel.link` | 日常首选，默认填这个 |
| **备用** | `https://api.kipfel.vrchat.org.cn` | 主线抽风或特定网络环境下的备选 |

---

## 选哪个版本？

按你的实际需求对号入座就行：

| 想要什么 | 用哪个接口 | 看这一页 |
|---|---|---|
| 只要直链播放（或标准视频 JSON） | `/v1/vrc`、`/v1/music` | [v1 核心接口](/zh/video-parser/v1) |
| 切伴奏、调人声比例、指定音乐线路 | `track=acc`、`vocal`、`cdn` | [v1 核心接口](/zh/video-parser/v1#music-playback) |
| 拉取 B 站视频弹幕 | `/v3/vrc-danmaku` | [v3 弹幕与歌词](/zh/video-parser/v3#danmaku) |
| 拉取逐字歌词（`words`）与封面 | `/v3/vrc-lyric` | [v3 弹幕与歌词](/zh/video-parser/v3#lyric) |
| 世界里用 Shader 硬解 BC1 封面 | `/cover-gpu.png`、`/s/{i}/cover-gpu.png` | [v3 弹幕与歌词](/zh/video-parser/v3#bc1-cover) |
| 一个入口通吃视频/音乐 + B 站分 P 合集 | `/v4/vrc`、`/v4/url` | [v4 统一入口](/zh/video-parser/v4) |
| 读网易云歌单列表 | `/v1/playlist`、`/v4/playlist` | [专题：歌单 / 槽位 / 搜索](/zh/video-parser/advanced#playlist) |
| VRChat 世界点歌（烤入固定 `VRCUrl`） | `/p`、`/poll`、`/s/{i}`、`/sell/{i}` | [专题：歌单 / 槽位 / 搜索](/zh/video-parser/advanced#slot-relay) |
| 在世界内直接搜歌 / 搜视频 | `/search`、`/v4/search` | [专题：歌单 / 槽位 / 搜索](/zh/video-parser/advanced#search) |

---

## Unity UA 分流规则

<FlowDiagram variant="ua-branch" />

::: warning 别搞混请求方式
- **各发各的请求**：在 VRChat 里，弹幕/歌词组件（UA 带 `Unity`）和视频播放器（UA 不带 `Unity`）是**两次独立请求**，不是一次请求塞两个 UA。
- **在浏览器或脚本里拿 JSON**：v3 / v4 加 `json=1`；v1 可以用 `-json` 后缀（如 `/v1/vrc-json`）、`json=1` 或请求头 `Accept: application/json`。
- `Accept` / `format` 对 v3 / v4 不起作用。
:::

---

## 错误响应与排查

### 错误返回长什么样

- **v1 / v3 / v4** 报错时会带上 `status` 字段：

```json
{
  "error": true,
  "status": 400,
  "code": "PARSE_ERROR",
  "message": "解析失败，请检查链接是否正确"
}
```

- **槽位中继**（`/p`、`/poll`、`/slots`、`/pocl`、`/s/{n}`、`/sell/{n}`、`/video-info/{n}`）只返回 `error`、`code`、`message`（可能带 `details`），**没有 `status` 字段**，HTTP 状态码直接看响应头。

### 常见错误码

| code | HTTP | 原因 |
|---|---|---|
| `METHOD_NOT_ALLOWED` | 405 | 没传 `url` 参数 |
| `IM_A_TEAPOT` | 418 | `url` 参数是空的 |
| `INVALID_URL` / `UNSUPPORTED_PLATFORM` | 422 | 链接格式不对，或者不支持这个平台 |
| `CONTENT_RESTRICTED` | 451 | 受限制内容 |
| `PARSE_ERROR` | 400 / 403 | 播放或非 Unity JSON 解析失败；被规则拦截时返回 403 |
| `INVALID_WORLD` / `INVALID_POOL` | 400 | 世界编号或池名不合法 |
| `INVALID_INPUT` / `INVALID_LIST_SCOPE` | 400 | 没给歌单/视频来源，或 `scope` 参数不对 |
| `UNSUPPORTED_PLAYLIST` | 400 | 不支持解析该平台的列表 |
| `WORLD_OR_SLOT_NOT_FOUND` | 404 | 找不到对应的世界或槽位记录 |
| `WORLD_DISABLED` | 403 | 该世界已被停用 |
| `SLOT_POOL_FULL` | 409 | 池子满了，且老记录还在保护期内 |
| `SLOT_MEDIA_ERROR` | 502 | 槽位对应的媒体直链解析失败 |
| `INVALID_TRACK` / `INVALID_VOCAL_LEVEL` | 400 | `track` 或 `vocal`（需为 `0`–`100` 整数）传错了 |
| `ACCOMPANIMENT_UNAVAILABLE` | 422 | 这首歌没有伴奏（比如纯音乐或受会员限制） |
| `STEMS_NOT_READY` | 503 | 伴奏还在分离处理中，等几秒再试同一地址 |

::: tip 注意“软失败”
- **v3 / v4 的 Unity 分支**：参数校验过了之后，哪怕内部解析失败也会返回 HTTP 200 和 `success: true` 的空壳（弹幕为 `platform: "generic"`、`comments: []`；歌词为 `generic` 和空数组，不保证带 `cover_mode`）。
- **v1 的 JSON 分支**：解析失败通常返回 HTTP 200 与 `code: -1`（规则拦截为 403）。**别只看 HTTP 200 就以为成功了。**
:::

---

## 不支持的平台

以下平台内容无法解析：

- 腾讯视频
- 爱奇艺
- 优酷
- 芒果TV
- 哔哩哔哩番剧
- 西瓜视频
- 搜狐视频

---

## 相关页面

- [v1 核心接口](/zh/video-parser/v1) —— 直链播放与伴奏线路
- [使用教程](/zh/video-parser/guide) —— 常见播放器接入方式
- [常见问题](/zh/video-parser/faq) —— 报错与播放异常排查
- [CDN 域名列表](/zh/video-parser/cdn) —— 地图白名单要加哪些域名
