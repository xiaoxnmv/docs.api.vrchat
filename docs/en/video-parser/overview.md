---
outline: deep
description: "kipfel.link Video Parser API overview: base URLs, endpoint selection guide, Unity User-Agent routing, error codes, and unsupported platforms."
prev:
  text: "Home"
  link: "/en/"
next:
  text: "v1 Core Endpoints"
  link: "/en/video-parser/v1"
---

# API Overview & Conventions

A free media parsing service built for VRChat players and world creators—supporting direct video/audio streams, Bilibili danmaku, word-level lyrics, GPU cover art, and pre-baked world jukebox slots.

## Base URLs

| Node | Base URL | When to use |
|---|---|---|
| **Primary** | `https://api.kipfel.link` | Default endpoint for all worlds and players |
| **Backup** | `https://api.kipfel.vrchat.org.cn` | Fallback if the primary domain is unreachable on your network |

---

## Which Endpoint Should I Use?

Pick the endpoint that matches what your world or player needs:

| Use Case | Endpoint | Docs |
|---|---|---|
| Direct stream URL (or basic video metadata JSON) | `/v1/vrc`, `/v1/music` | [v1 Core Endpoints](/en/video-parser/v1) |
| Accompaniment / vocal mix / custom music CDN | `track=acc`, `vocal`, `cdn` | [v1 Core Endpoints](/en/video-parser/v1#music-playback) |
| Fetch Bilibili comments / danmaku | `/v3/vrc-danmaku` | [v3 Danmaku & Lyrics](/en/video-parser/v3#danmaku) |
| Fetch word-by-word lyrics (`words`) & album art | `/v3/vrc-lyric` | [v3 Danmaku & Lyrics](/en/video-parser/v3#lyric) |
| Decode BC1 GPU cover textures in a VRChat shader | `/cover-gpu.png`, `/s/{i}/cover-gpu.png` | [v3 Danmaku & Lyrics](/en/video-parser/v3#bc1-cover) |
| Single entry point for both video & music + Bilibili parts | `/v4/vrc`, `/v4/url` | [v4 Unified Endpoint](/en/video-parser/v4) |
| Parse a NetEase Cloud Music playlist | `/v1/playlist`, `/v4/playlist` | [Playlists, Slots & Search](/en/video-parser/advanced#playlist) |
| World jukebox with pre-baked `VRCUrl` slots | `/p`, `/poll`, `/s/{i}`, `/sell/{i}` | [Playlists, Slots & Search](/en/video-parser/advanced#slot-relay) |
| Search songs or videos directly inside your world | `/search`, `/v4/search` | [Playlists, Slots & Search](/en/video-parser/advanced#search) |

---

## How Unity User-Agent Routing Works

<FlowDiagram variant="ua-branch" />

::: warning Two Separate Requests in VRChat
- **Player vs. Widget**: Your video player (no `Unity` in UA) and your lyrics/danmaku script (`Unity` in UA) make **two independent requests**—not one request with two UAs.
- **Getting JSON outside Unity**: Append `json=1` on v3 / v4. On v1, use the `-json` route suffix (like `/v1/vrc-json`), `json=1`, or `Accept: application/json`.
- `Accept` and `format` headers do **not** trigger JSON on v3 / v4.
:::

---

## Error Responses & Soft Failures

### Error Payload Shapes

- **v1 / v3 / v4** return a `status` field in JSON error bodies:

```json
{
  "error": true,
  "status": 400,
  "code": "PARSE_ERROR",
  "message": "Parsing failed, please check whether the URL is valid"
}
```

- **Slot Relay endpoints** (`/p`, `/poll`, `/slots`, `/pocl`, `/s/{n}`, `/sell/{n}`, `/video-info/{n}`) return `error`, `code`, `message` (and optional `details`) **without a `status` field**—read the HTTP status code from the response headers.

### Common Error Codes

| code | HTTP | Meaning |
|---|---|---|
| `METHOD_NOT_ALLOWED` | 405 | Missing `url` parameter |
| `IM_A_TEAPOT` | 418 | `url` parameter is empty |
| `INVALID_URL` / `UNSUPPORTED_PLATFORM` | 422 | Malformed URL or unsupported platform |
| `CONTENT_RESTRICTED` | 451 | Restricted content |
| `PARSE_ERROR` | 400 / 403 | Playback or non-Unity JSON parse failure; 403 when blocked by rules |
| `INVALID_WORLD` / `INVALID_POOL` | 400 | Invalid `world` ID or `pool` name |
| `INVALID_INPUT` / `INVALID_LIST_SCOPE` | 400 | Missing playlist/video source or invalid `scope` |
| `UNSUPPORTED_PLAYLIST` | 400 | Playlist platform is not supported |
| `WORLD_OR_SLOT_NOT_FOUND` | 404 | World ID or slot record does not exist |
| `WORLD_DISABLED` | 403 | World ID has been disabled |
| `SLOT_POOL_FULL` | 409 | Slot pool is full and existing entries are still protected |
| `SLOT_MEDIA_ERROR` | 502 | Failed to resolve the media stream for this slot |
| `INVALID_TRACK` / `INVALID_VOCAL_LEVEL` | 400 | Invalid `track` or `vocal` (must be an integer `0`–`100`) |
| `ACCOMPANIMENT_UNAVAILABLE` | 422 | No accompaniment available (e.g. instrumental or VIP-restricted) |
| `STEMS_NOT_READY` | 503 | Accompaniment stems are still processing—retry the same URL shortly |

::: tip Watch Out for "Soft Failures"
- **v3 / v4 Unity branch**: Once query validation passes, an internal parse failure still returns HTTP 200 with `success: true` and an empty shell (`platform: "generic"`, `comments: []` for danmaku; `generic` and empty arrays for lyrics, without guaranteeing `cover_mode`).
- **v1 JSON branch**: Parse failures typically return HTTP 200 with `code: -1` (or 403 if blocked by rules). **Never rely on HTTP 200 alone to assume success.**
:::

---

## Unsupported Platforms

The following platforms are restricted and not supported:

- Tencent Video
- iQIYI
- Youku
- Mango TV
- Bilibili Bangumi (licensed anime series)
- Xigua Video
- Sohu Video

---

## Related Pages

- [v1 Core Endpoints](/en/video-parser/v1) — Direct playback & accompaniment tracks
- [Usage Guide](/en/video-parser/guide) — Integration tips for VRChat players
- [FAQ](/en/video-parser/faq) — Troubleshooting playback & error codes
- [CDN Domain List](/en/video-parser/cdn) — Domains for your VRChat world URL whitelist
