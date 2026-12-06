---
outline: deep
description: "kipfel.link 专题接口文档：歌单解析（/v1/playlist、/v4/playlist）、VRChat 世界槽位中继（/p、/poll、/s/{i}、/sell/{i}）与多平台搜索及 BC1 封面（/search、/v4/search）。"
prev:
  text: "v4 统一合并接口"
  link: "/zh/video-parser/v4"
next:
  text: "视频解析使用教程"
  link: "/zh/video-parser/guide"
---

# 专题：歌单、槽位中继与搜索

这一页整理了三个进阶场景：直接解析歌单、在 VRChat 世界里用固定 `VRCUrl` 做点歌台、以及在世界内多平台搜歌搜视频。

---

## 歌单解析 {#playlist}

<ApiEndpoint
  path="/v1/playlist"
  :aliases="['/v4/playlist']"
  :responses="['JSON']"
  summary="解析网易云歌单列表（始终返回 JSON）。如果要读 B 站分 P 或合集，请用下面的 /p 槽位中继接口。"
/>

### 请求参数

| 参数 | 必填 | 说明 |
|---|---|---|
| `url` | 是 | 网易云音乐歌单链接 |

::: warning 注意
- `playlist.tracks[].index` 是从 1 开始的列表序号，**不是世界槽位编号**。
- 歌单接口不支持 `nocache=1`，选歌时请直接拿每首歌的 `tracks[].url`；旧版 `i` / `index` / `@N` 选曲方式当前未接入。
:::

<details>
<summary>展开查看歌单 JSON 响应示例与字段说明</summary>

```json
{
  "success": true,
  "platform": "网易云音乐",
  "platform_key": "netease",
  "playlist": {
    "id": "https://music.163.com/playlist?id=3778678",
    "name": "歌单名称",
    "creator": "",
    "creator_id": "",
    "cover_url": "",
    "track_count": 1,
    "count": 1,
    "tracks": [
      {
        "index": 1,
        "id": "347230",
        "title": "海阔天空",
        "name": "海阔天空",
        "artists": "Beyond",
        "album": "专辑名称",
        "duration": 326,
        "url": "https://api.kipfel.link/v4/vrc?url=https%3A%2F%2Fmusic.163.com%2Fsong%3Fid%3D347230"
      }
    ]
  }
}
```

- `platform_key` / `platform`：平台标识与展示名。
- `playlist.track_count` / `playlist.count`：总曲目数 / 本次返回曲目数。
- `tracks[].url`：对应单曲的 `/v4/vrc?url=...`，按 UA 返回歌词 JSON 或 302。
- `creator`、`creator_id`、`cover_url` 当前为空字符串。

</details>

---

## 槽位中继（VRChat 世界点歌） {#slot-relay}

Udon 在运行时没法动态拼接 `VRCUrl`，所以做法是：**把一批固定地址（例如 `/s/0?world=demo`）提前烤进世界，再由服务器把编号动态映射到具体歌曲或视频。**

<FlowDiagram variant="slot-relay" />

::: warning `world` 参数格式与申请方式
- **格式要求**：下面所有接口都必须传一次 `world`，仅限 1–64 位英文字母、数字和下划线，不能重复传参，也不要做百分号编码。
- **如何申请世界 ID**：请发送邮件至 [admin@kipfel.link](mailto:admin@kipfel.link?subject=申请开通世界ID&body=您好，我希望申请开通世界编号：%0A期望的世界%20ID%20/%20简称（1-64位字母/数字/下划线）：%0A地图名称及%20VRChat%20链接：)，在邮件中写明你需要的**世界 ID 或简称**以及地图信息，审核开通后即可使用。
:::

### 1. 导入歌单或分 P：`GET /p`

<ApiEndpoint
  path="/p"
  :responses="['JSON']"
  summary="玩家在世界里提交歌单 ID 或链接，加载后返回与 /poll 同结构的清单。"
/>

| 参数 | 必填 | 说明 |
|---|---|---|
| `world` | 是 | 已开通的世界编号 |
| `u` | 是 | 歌单 ID 或链接（可用 `url` 代替 `u`；纯数字默认当网易云歌单 ID；支持网易云歌单、B 站分 P / 合集） |
| `scope` | 否 | `auto`（默认）、`parts`、`collection`，用于指定 B 站读取范围 |

::: warning 会替换当前列表
`/p` 会覆盖**同一个 world、同一个池**当前的列表。同一个世界里的房间共享这份列表；不同世界、以及音乐/视频/合集池彼此独立。编号在保护期内保留，池满后会回收过期记录，所以**别把编号当成歌曲永久 ID**。
:::

### 2. 读取当前清单：`GET /poll`

<ApiEndpoint
  path="/poll"
  :aliases="['/slots', '/pocl']"
  :responses="['JSON']"
  summary="读取指定世界各池的当前列表。省略 pool 时默认读音乐池；/pocl 固定读视频池。"
/>

| 池 (`pool=`) | 列表字段 | 说明 |
|---|---|---|
| `music`（音乐） | `songs` | `i` 为服务器分配的播放编号 |
| `video`（视频） | `items` | 含 `bvid`、`cid`、`page`，多分 P 条目带有 `parts`；`playableTotal` 为可播项数，有合集时带 `collectionId` |
| `collection`（合集／收藏夹） | `items` | 部分来源另返回 `folders` |

::: tip 读列表和取编号的小细节
视频池里也会带一个基础 `songs` 字段，读视频列表时请认准 `items`。拼接播放地址时取条目的 `i`（若视频有 `parts`，取对应分 P 的 `parts[].i`）。编号可能不连续，别拿数组下标当播放编号。
:::

### 3. 按编号播放与查详情

| 内容 | 拉取列表 | 播放与详情 |
|---|---|---|
| **音乐歌单** | `/poll?world=demo&pool=music`（读 `songs`） | `/s/{i}?world=demo`（Unity UA 或 `json=1` 返回歌词 JSON，其余 302） |
| **视频分 P** | `/poll?world=demo&pool=video`（读 `items`） | `/sell/{i}?world=demo` 返回 302；详情 JSON 查 `/video-info/{i}?world=demo` |
| **合集／收藏夹** | `/poll?world=demo&pool=collection`（读 `items`） | `/sell/{i}?world=demo&pool=collection`（Unity UA 或 `json=1` 返回详情 JSON，其余 302）；也可查 `/video-info/{i}?world=demo&pool=collection` |

<ApiPlayground
  endpoint="/p"
  title="槽位加载 (/p) URL 拼接器"
  :params="[
    { name: 'world', label: '世界编号', required: true, defaultValue: 'demo', placeholder: 'demo' },
    { name: 'scope', label: 'B站范围', type: 'select', defaultValue: '', options: [{ label: 'auto（默认）', value: '' }, { label: 'parts（分P）', value: 'parts' }, { label: 'collection（合集）', value: 'collection' }] },
    { name: 'u', label: '歌单ID或链接', required: true, placeLast: true, placeholder: '3778678 或 B站视频链接' }
  ]"
/>

<details>
<summary>展开查看 /poll 音乐池 JSON 响应示例与常用 curl 命令</summary>

```json
{
  "type": "music_playlist",
  "pool": "music",
  "world": "demo",
  "max": 100000,
  "ok": true,
  "name": "歌单名称",
  "source": "https://music.163.com/playlist?id=3778678",
  "platform": "netease",
  "updatedAt": "2026-10-30T08:00:00Z",
  "mode": "idpool",
  "songs": [
    {
      "i": 0,
      "id": "347230",
      "title": "海阔天空",
      "artist": "Beyond",
      "album": "专辑名称",
      "duration": 326,
      "songUrl": "https://music.163.com/song?id=347230"
    }
  ],
  "total": 1
}
```

```bash
curl -G "https://api.kipfel.link/p" --data-urlencode "world=demo" --data-urlencode "u=3778678"
curl "https://api.kipfel.link/poll?world=demo&pool=music"
curl "https://api.kipfel.link/poll?world=demo&pool=video"
curl "https://api.kipfel.link/poll?world=demo&pool=collection"
curl "https://api.kipfel.link/pocl?world=demo"
curl -I "https://api.kipfel.link/s/0?world=demo"
curl -I "https://api.kipfel.link/sell/0?world=demo"
curl "https://api.kipfel.link/video-info/0?world=demo"
```

</details>

---

## 多平台搜索与 BC1 封面 {#search}

<ApiEndpoint
  path="/search"
  :aliases="['/v4/search']"
  :responses="['JSON', '独立搜索池槽位']"
  summary="同时支持音乐（网易云、酷狗、QQ 音乐、酷我）与视频（哔哩哔哩、AcFun）的单平台及混合搜索，每条结果自带来源标注与 wimbc1png1 BC1 封面。"
/>

::: tip 参数顺序建议
在 VRChat 里拼接请求时，把固定参数（`w`、`p`、`pl`、`m`、`f`、`st`、`dm`、`n`、`pg`）全放前面，**把搜索词 `q=` 放最后**。这样就算玩家输入的关键词里带 `&`，也不会把参数截断。
:::

### 请求参数（短参均兼容完整英文名）

| 短参 | 完整名 | 默认值 | 说明 |
|---|---|---|---|
| `w` | `world` | 可选 | 已开通的世界编号；传了就会分配独立搜索池槽位，不传则返回动态 BC1 地址 |
| `p` | `platform` | `a` | `wy`(网易云)、`kg`(酷狗)、`qq`(QQ 音乐)、`kw`(酷我)、`bv`(B 站)、`ac`(AcFun)、`m`(全部音乐)、`v`(全部视频)、`a`(音视频混合)，支持逗号多选如 `wy,kg,bv` |
| `pl` | `pool` | 按 `p` 自动 | 强制归池：`m`(`search_music`)、`v`(`search_video`)、`a`(`search_all`) |
| `m` | `preset` | `d` | 字段预设：`c`(仅 BC1 封面)、`s`(封面+标题)、`d`(默认，关闭统计)、`f`(全量含统计) |
| `f` | `fields` | 按 `m` | 自定义返回字段短码（逗号分隔，优先级高于 `m`），见下方折叠表 |
| `st` | `stats` | `0` | 传 `1` 开启全部统计字段（播放、点赞、弹幕、评论、转发、收藏） |
| `dm` | `desc_max` | `80` | 简介最大字符数（`0` 不返回简介，上限 `300`） |
| `n` | `limit` | `10` | 返回条数（`1`–`30`） |
| `pg` | `page` | `1` | 页码（从 `1` 起） |
| `q` | `keyword` | **必填（放最后）** | 搜索关键词 |

<ApiPlayground
  endpoint="/search"
  title="多平台搜索 URL 拼接器（自动将 q= 置于末尾）"
  :params="[
    { name: 'w', label: '世界编号', defaultValue: 'demo', placeholder: 'demo' },
    { name: 'p', label: '平台', type: 'select', defaultValue: 'a', options: [{ label: 'a（全平台混合）', value: 'a' }, { label: 'm（全部音乐）', value: 'm' }, { label: 'v（全部视频）', value: 'v' }, { label: 'wy（网易云）', value: 'wy' }, { label: 'qq（QQ音乐）', value: 'qq' }, { label: 'kg（酷狗）', value: 'kg' }, { label: 'kw（酷我）', value: 'kw' }, { label: 'bv（B站）', value: 'bv' }, { label: 'ac（AcFun）', value: 'ac' }] },
    { name: 'm', label: '字段预设', type: 'select', defaultValue: 'd', options: [{ label: 'd（默认精简）', value: 'd' }, { label: 'c（仅BC1封面）', value: 'c' }, { label: 's（封面+标题）', value: 's' }, { label: 'f（全量含统计）', value: 'f' }] },
    { name: 'n', label: '条数 (1-30)', type: 'number', defaultValue: '10' },
    { name: 'f', label: '自定义字段短码', placeholder: '如 c,t,vw,lk,dm' },
    { name: 'q', label: '搜索词', required: true, placeLast: true, placeholder: '海阔天空' }
  ]"
/>

### 3 个独立搜索池与固定槽位地址

搜索拥有 3 个独立池子，不会干扰歌单（`music`）、分 P（`video`）与合集（`collection`）池：

| 搜索池 | 路径短名 | BC1 封面固定地址 | 播放 / 详情固定地址 |
|---|---|---|---|
| `search_music` | `m` | `/search/m/{i}/cover-gpu.png?w={世界编号}` | `/search/m/{i}?w={世界编号}` |
| `search_video` | `v` | `/search/v/{i}/cover-gpu.png?w={世界编号}` | `/search/v/{i}?w={世界编号}` |
| `search_all` | `a` | `/search/a/{i}/cover-gpu.png?w={世界编号}` | `/search/a/{i}?w={世界编号}` |

- `/search/{m|v|a}/{i}/cover-gpu.png?w=...` 返回标准 `image/png`（`X-Texture-Format: wimbc1png1`、`X-Texture-Origin: top-left`、`X-Texture-Mipmaps: 0`）。
- `/search/{m|v|a}/{i}?w=...` 普通播放器返回 302 播放地址；Unity UA 或 `json=1` 时音乐返回歌词 JSON、视频返回弹幕 JSON。
- 也可以通过 `/poll?world={世界编号}&pool=search_music`（或 `search_video`、`search_all`）拉取当前搜索池快照。

<details>
<summary>展开查看自定义字段短码（f=）对照表与返回 JSON 示例</summary>

| `f=` 短码 | 兼容全名 | JSON 键 | 默认 | 说明 |
|---|---|---|---|---|
| `c` | `cover` | `cv` | 开启 | BC1 纹理封面地址 |
| `t` | `title` | `t` | 开启 | 标题 |
| `d` | `desc` | `d` | 开启 | 简介（按 `dm` 截断） |
| `a` | `artist` / `author` | `a` | 开启 | 歌手 / 作者 |
| `du` | `duration` | `du` | 开启 | 时长（秒） |
| `u` | `play` | `u` | 开启 | 播放 / 详情地址 |
| `al` | `album` | `al` | 关闭 | 音乐专辑名 |
| `id` | `id` / `bvid` | `id`、`bv` | 关闭 | 作品 ID / BV 号 |
| `src` | `url` / `source` | `src` | 关闭 | 原始链接 |
| `st` | `stats` | `st` | 关闭 | 全部统计数据 |
| `vw` / `lk` / `dm` / `cm` / `sh` / `fv` | 对应统计英文名 | `st.*` | 关闭 | 播放 / 点赞 / 弹幕 / 评论 / 转发 / 收藏 |

每条结果默认带 `i`（槽位号，传 `w` 时存在）、`p`（平台标识）、`pn`（平台中文名）、`k`（`m` 音乐 / `v` 视频）；`m=c` 极限封面模式仅保留 `i`、`p`、`cv`。

```json
{
  "ok": true,
  "pl": "search_all",
  "w": "demo",
  "ce": "png",
  "cf": "wimbc1png1",
  "co": "top-left",
  "cm": false,
  "cs": 512,
  "total": 2,
  "items": [
    {
      "i": 0,
      "p": "netease",
      "pn": "网易云音乐",
      "k": "m",
      "t": "晴天",
      "a": "周杰伦",
      "du": 269,
      "cv": "https://api.kipfel.link/search/a/0/cover-gpu.png?w=demo",
      "u": "https://api.kipfel.link/search/a/0?w=demo"
    },
    {
      "i": 1,
      "p": "bilibili",
      "pn": "哔哩哔哩",
      "k": "v",
      "t": "【4K修复】周杰伦 - 晴天MV",
      "a": "某UP主",
      "d": "视频简介...",
      "du": 270,
      "cv": "https://api.kipfel.link/search/a/1/cover-gpu.png?w=demo",
      "u": "https://api.kipfel.link/search/a/1?w=demo"
    }
  ]
}
```

</details>
