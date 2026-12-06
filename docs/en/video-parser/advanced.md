---
outline: deep
description: "kipfel.link Advanced Endpoints: NetEase playlists (/v1/playlist, /v4/playlist), VRChat world slot relay (/p, /poll, /s/{i}, /sell/{i}), and multi-platform search (/search, /v4/search)."
prev:
  text: "v4 Unified Endpoint"
  link: "/en/video-parser/v4"
next:
  text: "Usage Guide"
  link: "/en/video-parser/guide"
---

# Playlists, Slot Relay & Search

Advanced endpoints for importing playlists, running a pre-baked `VRCUrl` jukebox in VRChat worlds, and searching music/videos in-world.

---

## Playlist Parsing {#playlist}

<ApiEndpoint
  path="/v1/playlist"
  :aliases="['/v4/playlist']"
  :responses="['JSON']"
  summary="Fetches tracks from a NetEase Cloud Music playlist (always returns JSON). For Bilibili parts/collections, use /p below."
/>

| Parameter | Required | Description |
|---|---|---|
| `url` | Yes | NetEase Cloud Music playlist URL |

::: warning Notes
- `playlist.tracks[].index` is a 1-based list index—**not a world slot ID**.
- `nocache=1` and legacy `i` / `index` / `@N` selectors are not supported; play tracks using each item's `tracks[].url`.
:::

<details>
<summary>Expand playlist JSON example</summary>

```json
{
  "success": true,
  "platform": "网易云音乐",
  "platform_key": "netease",
  "playlist": {
    "id": "https://music.163.com/playlist?id=3778678",
    "name": "Playlist Name",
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
        "album": "Album",
        "duration": 326,
        "url": "https://api.kipfel.link/v4/vrc?url=https%3A%2F%2Fmusic.163.com%2Fsong%3Fid%3D347230"
      }
    ]
  }
}
```

</details>

---

## Slot Relay (VRChat World Jukebox) {#slot-relay}

Because Udon cannot construct `VRCUrl` values dynamically at runtime, you bake a fixed pool of slot URLs (like `/s/0?world=demo`) into your world and let the server map each slot ID `i` to the loaded songs or videos.

<FlowDiagram variant="slot-relay" />

::: warning `world` Parameter & How to Request One
- **Format**: Pass `world` once (1–64 alphanumeric/underscore characters, no duplicates or percent-encoding).
- **Need a World ID?**: Email [admin@kipfel.link](mailto:admin@kipfel.link?subject=World%20ID%20Request&body=Desired%20World%20ID%20/%20short%20name%20(1-64%20chars):%0AVRChat%20world%20name%20and%20link:) with your desired **world ID / short name** and map details.
:::

### 1. Load a Playlist or Video into a Pool: `GET /p`

<ApiEndpoint
  path="/p"
  :responses="['JSON']"
  summary="Loads a NetEase playlist or Bilibili video parts/collection into the world's pool and returns the updated list."
/>

| Parameter | Required | Description |
|---|---|---|
| `world` | Yes | Enabled world ID |
| `u` | Yes | Playlist ID or URL (`url` alias accepted; bare digits default to NetEase playlist ID) |
| `scope` | No | `auto` (default), `parts`, or `collection` for Bilibili sources |

::: warning Side Effects
`/p` replaces the active list for **that same `world` and `pool`**. Different worlds and the `music`, `video`, and `collection` pools are isolated. Slot IDs are temporary and recycled when full—do not store them as permanent track IDs.
:::

### 2. Poll Current Slots: `GET /poll`

<ApiEndpoint
  path="/poll"
  :aliases="['/slots', '/pocl']"
  :responses="['JSON']"
  summary="Reads the active list for a world pool. Defaults to music when pool is omitted; /pocl always reads the video pool."
/>

| Pool (`pool=`) | Array Key | Item Details |
|---|---|---|
| `music` | `songs` | Each item carries its assigned slot ID `i` |
| `video` | `items` | Contains `bvid`, `cid`, `page`, and `parts` when multi-part |
| `collection` | `items` | Some sources also include `folders` |

### 3. Play & Inspect by Slot ID `i`

| Content | Poll List | Play / Info URL |
|---|---|---|
| **Music** | `/poll?world=demo&pool=music` (`songs`) | `/s/{i}?world=demo` (Unity UA or `json=1` → lyrics JSON; others → 302) |
| **Video Parts** | `/poll?world=demo&pool=video` (`items`) | `/sell/{i}?world=demo` (302); details via `/video-info/{i}?world=demo` |
| **Collection** | `/poll?world=demo&pool=collection` (`items`) | `/sell/{i}?world=demo&pool=collection` (Unity UA / `json=1` → JSON; others → 302) |

<ApiPlayground
  endpoint="/p"
  title="Slot Loader (/p) URL Builder"
  :params="[
    { name: 'world', label: 'World ID', required: true, defaultValue: 'demo', placeholder: 'demo' },
    { name: 'scope', label: 'Bilibili Scope', type: 'select', defaultValue: '', options: [{ label: 'auto (Default)', value: '' }, { label: 'parts', value: 'parts' }, { label: 'collection', value: 'collection' }] },
    { name: 'u', label: 'Playlist ID or URL', required: true, placeLast: true, placeholder: '3778678 or Bilibili URL' }
  ]"
/>

---

## Multi-Platform Search & BC1 Covers {#search}

<ApiEndpoint
  path="/search"
  :aliases="['/v4/search']"
  :responses="['JSON', 'Dedicated Search Pools']"
  summary="Unified search across music (NetEase, Kugou, QQ Music, Kuwo) and video (Bilibili, AcFun) with wimbc1png1 BC1 cover slots."
/>

::: tip Keep `q=` Last in VRChat
Always place fixed parameters (`w`, `p`, `pl`, `m`, `f`, `st`, `dm`, `n`, `pg`) **before `q=`** so user search queries containing `&` won't break parameter parsing.
:::

| Short | Full Name | Default | Description |
|---|---|---|---|
| `w` | `world` | Optional | Enabled world ID to allocate dedicated search slot URLs |
| `p` | `platform` | `a` | `wy`, `kg`, `qq`, `kw`, `bv`, `ac`, `m` (all music), `v` (all video), `a` (all); comma-separated allowed |
| `pl` | `pool` | Auto | Override target pool: `m` (`search_music`), `v` (`search_video`), `a` (`search_all`) |
| `m` | `preset` | `d` | `c` (BC1 cover only), `s` (cover+title), `d` (default, no stats), `f` (full with stats) |
| `f` | `fields` | From `m` | Comma-separated field codes (overrides `m`) |
| `st` | `stats` | `0` | Pass `1` to include all play/like/comment stats |
| `dm` | `desc_max` | `80` | Max description characters (`0` to omit, max `300`) |
| `n` | `limit` | `10` | Results per page (`1`–`30`) |
| `pg` | `page` | `1` | Page number (1-based) |
| `q` | `keyword` | **Required (last)** | Search query |

<ApiPlayground
  endpoint="/search"
  title="Multi-Platform Search Builder (places q= last)"
  :params="[
    { name: 'w', label: 'World ID', defaultValue: 'demo', placeholder: 'demo' },
    { name: 'p', label: 'Platform', type: 'select', defaultValue: 'a', options: [{ label: 'a (All)', value: 'a' }, { label: 'm (Music)', value: 'm' }, { label: 'v (Video)', value: 'v' }, { label: 'wy (NetEase)', value: 'wy' }, { label: 'qq (QQ Music)', value: 'qq' }, { label: 'bv (Bilibili)', value: 'bv' }] },
    { name: 'm', label: 'Preset', type: 'select', defaultValue: 'd', options: [{ label: 'd (Default)', value: 'd' }, { label: 'c (BC1 Cover Only)', value: 'c' }, { label: 's (Cover + Title)', value: 's' }, { label: 'f (Full + Stats)', value: 'f' }] },
    { name: 'n', label: 'Limit (1-30)', type: 'number', defaultValue: '10' },
    { name: 'f', label: 'Custom Fields', placeholder: 'e.g. c,t,vw,lk,dm' },
    { name: 'q', label: 'Keyword', required: true, placeLast: true, placeholder: '海阔天空' }
  ]"
/>

### Dedicated Search Pools

| Pool | Short Path | Fixed BC1 Cover URL | Fixed Play / Info URL |
|---|---|---|---|
| `search_music` | `m` | `/search/m/{i}/cover-gpu.png?w={world}` | `/search/m/{i}?w={world}` |
| `search_video` | `v` | `/search/v/{i}/cover-gpu.png?w={world}` | `/search/v/{i}?w={world}` |
| `search_all` | `a` | `/search/a/{i}/cover-gpu.png?w={world}` | `/search/a/{i}?w={world}` |
